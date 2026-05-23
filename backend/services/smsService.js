import twilio from 'twilio';

export const dispatchMobileSMS = async (userHandle, grievanceId, statusText) => {
  const numericString = userHandle.trim().replace(/\D/g, '');
  
  if (numericString.length >= 10) {
    const phoneNumber = `+91${numericString.slice(-10)}`;
    try {
      const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
      
      // Updated: Replaced trial prefix with "Welcome to CivicSetu"
      const fullMessage = `Welcome to CivicSetu!\nID: SETU-${grievanceId}\nStatus: ${statusText}\n- CivicSetu Team`.substring(0, 100);
      
      await client.messages.create({
        body: fullMessage,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phoneNumber
      });
      return true;
    } catch (error) {
      console.error("SMS Error:", error.message);
      return false;
    }
  }
  return false;
};