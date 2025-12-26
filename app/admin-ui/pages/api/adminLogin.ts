// Next.js API route mock for admin login (only for UI testing)
import type { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    const { countryCode, mobile, role } = req.body;
    if (mobile === '9999999999') {
      return res.status(200).json({ status: true, message: 'Login successful', token: 'mock-admin-token' });
    }
    return res.status(401).json({ status: false, message: 'Invalid mobile or role' });
  }
  res.status(405).json({ status: false, message: 'Method not allowed' });
}
