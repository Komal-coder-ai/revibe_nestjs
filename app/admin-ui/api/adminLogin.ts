// Mock API handler for admin login (client-side only)
export async function adminLogin({ countryCode, mobile, role }: { countryCode: string; mobile: string; role: string }) {
  // Simulate API call
  return new Promise<{ data: { status: boolean; message: string; otp?: string } }>((resolve) => {
    setTimeout(() => {
      if (mobile === '9999999999') {
        resolve({ data: { status: true, message: 'OTP sent successfully', otp: '123456' } });
      } else {
        resolve({ data: { status: false, message: 'Invalid mobile or role' } });
      }
    }, 800);
  });
}
