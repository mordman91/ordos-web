const { Resend } = require('resend');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { fname, lname, phone, address, notes, date, time, services } = req.body;

  if (!fname || !phone || !address || !date || !time || !services) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  await resend.emails.send({
    from: 'ORDO Bookings <onboarding@resend.dev>',
    to: 'matthew.t.ordman@gmail.com',
    reply_to: phone,
    subject: `New Booking Request — ${fname} ${lname}`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px">
        <h2 style="color:#1E1E1B;margin-bottom:4px">New ORDO Booking Request</h2>
        <p style="color:#999;font-size:14px;margin-top:0">Submitted via ordoshomecare.com</p>
        <hr style="border:none;border-top:1px solid #eee;margin:20px 0"/>
        <table style="width:100%;border-collapse:collapse;font-size:15px">
          <tr><td style="padding:8px 0;color:#666;width:120px">Name</td><td style="padding:8px 0;font-weight:600">${fname} ${lname}</td></tr>
          <tr><td style="padding:8px 0;color:#666">Phone</td><td style="padding:8px 0"><a href="tel:${phone}">${phone}</a></td></tr>
          <tr><td style="padding:8px 0;color:#666">Address</td><td style="padding:8px 0">${address}</td></tr>
          <tr><td style="padding:8px 0;color:#666">Date</td><td style="padding:8px 0">${date}</td></tr>
          <tr><td style="padding:8px 0;color:#666">Time</td><td style="padding:8px 0">${time}</td></tr>
          <tr><td style="padding:8px 0;color:#666">Services</td><td style="padding:8px 0">${services}</td></tr>
          ${notes ? `<tr><td style="padding:8px 0;color:#666;vertical-align:top">Notes</td><td style="padding:8px 0">${notes}</td></tr>` : ''}
        </table>
        <hr style="border:none;border-top:1px solid #eee;margin:20px 0"/>
        <p style="font-size:13px;color:#aaa">ORDO's Home Care &mdash; St. Louis Home Tune-Up</p>
      </div>
    `
  });

  return res.status(200).json({ success: true });
};
