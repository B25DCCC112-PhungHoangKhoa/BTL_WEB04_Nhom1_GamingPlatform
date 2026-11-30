import type { Request, Response } from 'express';
import Order from '../models/Order.js';

interface SepayWebhookBody {
  id?: number | string;
  gateway?: string;
  transactionDate?: string;
  accountNumber?: string;
  subAccount?: string;
  code?: string | null;
  content?: string;
  transferType?: 'in' | 'out';
  description?: string;
  transferAmount?: number;
  referenceCode?: string;
  accumulated?: number;
}

export async function handleSepayPaymentWebhook(req: Request, res: Response): Promise<void> {
  try {
    const webhookKey = process.env.SEPAY_WEBHOOK_KEY;
    if (webhookKey) {
      const authHeader = (req.headers['authorization'] as string);
      const expectedHeader = `Apikey ${webhookKey}`;
      if (authHeader !== expectedHeader && authHeader !== webhookKey) {
        console.warn('[SePay Webhook] Unauthorized webhook attempt:', authHeader);
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }
    }

    const payload: SepayWebhookBody = req.body || {};
    console.log('[SePay Webhook] Received payload:', JSON.stringify(payload));

    // Chỉ nhận tiền vào ('in')
    if (payload.transferType && payload.transferType.toLowerCase() === 'out') {
      console.log('[SePay Webhook] Ignored outgoing transfer');
      res.status(200).json({ success: true, message: 'Ignored outgoing transfer' });
      return;
    }

    const content = payload.content || '';
    const description = payload.description || '';
    const combinedText = `${content} ${description}`.trim();
    const transferAmount = Number(payload.transferAmount) || 0;

    // 1. tìm kiếm transfer code / order code qua regex hoặc code field
    const candidates: string[] = [];
    if (payload.code) {
      candidates.push(payload.code.trim());
    }

    // Kiểm tra NAP <code/orderCode> pattern (e.g. NAP d6yc33 or NAP CT8F2A19)
    const napMatches = combinedText.matchAll(/NAP\s*([a-zA-Z0-9]+)/gi);
    for (const match of napMatches) {
      if (match[1]) {
        candidates.push(match[1].trim());
      }
    }

    // Kiểm tra CTxxxxxx pattern (orderCode)
    const ctMatches = combinedText.matchAll(/(CT[a-zA-Z0-9]{6,8})/gi);
    for (const match of ctMatches) {
      if (match[1]) {
        candidates.push(match[1].trim());
      }
    }

    let matchedOrder = null;

    // 2. Tìm candidate
    for (const code of candidates) {
      const escaped = code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      matchedOrder = await Order.findOne({
        $or: [
          { transferCode: { $regex: new RegExp(`^${escaped}$`, 'i') } },
          { orderCode: { $regex: new RegExp(`^${escaped}$`, 'i') } },
        ],
        paymentStatus: 'pending',
      });
      if (matchedOrder) break;
    }

    // Fallback để tìm kiếm trong 7 ngày gần đây nếu không tìm thấy bằng candidates
    if (!matchedOrder) {
      const recentPendingOrders = await Order.find({
        paymentStatus: 'pending',
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      });

      const upperText = combinedText.toUpperCase();
      for (const order of recentPendingOrders) {
        const tCode = order.transferCode ? order.transferCode.toUpperCase() : '';
        const oCode = order.orderCode ? order.orderCode.toUpperCase() : '';

        if ((tCode && upperText.includes(tCode)) || (oCode && upperText.includes(oCode))) {
          matchedOrder = order;
          break;
        }
      }
    }

    if (!matchedOrder) {
      console.warn('[SePay Webhook] No matching pending order found for text:', combinedText);
      res.status(200).json({
        success: true,
        message: 'No matching pending order found, logged for review',
      });
      return;
    }

    // Kiểm tra số tiền thanh toán (allow transferAmount >= totalPrice)
    if (transferAmount > 0 && transferAmount < matchedOrder.totalPrice) {
      console.warn(
        `[SePay Webhook] Underpaid: expected ${matchedOrder.totalPrice}, received ${transferAmount} for order ${matchedOrder.orderCode}`
      );
      res.status(200).json({
        success: true,
        message: 'Underpaid transfer amount, pending manual resolution',
      });
      return;
    }

    // Để đã trả
    matchedOrder.paymentStatus = 'paid';
    if (matchedOrder.orderStatus === 'pending') {
      matchedOrder.orderStatus = 'in_progress';
    }

    // Thêm thông tin ghi chú về giao dịch SePay vào accountInfo.note
    const refCode = payload.referenceCode || payload.id || 'N/A';
    const payNote = `[SePay ${payload.gateway || 'Bank'} Ref: ${refCode} - ${transferAmount}đ]`;
    matchedOrder.accountInfo = matchedOrder.accountInfo || {
      inGameAccount: '',
      inGamePassword: '',
      inGameServer: 'VN',
      inGameName: '',
      note: '',
    };
    matchedOrder.accountInfo.note = matchedOrder.accountInfo.note
      ? `${matchedOrder.accountInfo.note} | ${payNote}`
      : payNote;

    await matchedOrder.save();

    console.log(
      `[SePay Webhook] Order ${matchedOrder.orderCode} successfully updated to 'paid' and 'in_progress'`
    );

    res.status(200).json({
      success: true,
      message: 'Payment processed and order updated successfully',
      orderCode: matchedOrder.orderCode,
    });
  } catch (error) {
    console.error('[SePay Webhook Error]:', error);
    res.status(500).json({ success: false, message: 'Internal server error processing webhook' });
  }
}
