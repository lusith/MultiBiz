import { NextRequest, NextResponse } from 'next/server';

// Initialize Twilio client
// const twilio = require('twilio');
// const client = twilio(
//   process.env.TWILIO_ACCOUNT_SID,
//   process.env.TWILIO_AUTH_TOKEN
// );

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phoneNumber, message, orderId, customerId } = body;

    if (!phoneNumber || !message) {
      return NextResponse.json(
        { error: 'Phone number and message are required' },
        { status: 400 }
      );
    }

    // TODO: Implement actual Twilio WhatsApp sending
    // const result = await client.messages.create({
    //   from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
    //   body: message,
    //   to: `whatsapp:${phoneNumber}`,
    // });

    // For now, return mock success response
    console.log('[WhatsApp API] Message would be sent:', {
      to: phoneNumber,
      message,
      orderId,
      customerId,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: 'Message sent successfully',
      sid: 'mock_sid_' + Date.now(),
    });
  } catch (error) {
    console.error('[WhatsApp API Error]:', error);
    return NextResponse.json(
      { error: 'Failed to send message' },
      { status: 500 }
    );
  }
}
