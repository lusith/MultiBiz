export const getTwilioClient = () => {
  // Client-side helper to prepare WhatsApp requests
  // Actual API calls go through Next.js API routes
  return {
    sendMessage: async (phoneNumber: string, message: string) => {
      const response = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber, message }),
      });
      return response.json();
    },
  };
};
