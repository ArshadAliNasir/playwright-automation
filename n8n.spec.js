import { test, expect } from '@playwright/test';

test('n8n automation Testing', async ({ page, context }) => {
  test.setTimeout(180000);

  // ---------------- Mail.tm ----------------
  await page.goto('https://mail.tm/en/', { waitUntil: 'domcontentloaded' });

  const emailInput = page.locator('#Dont_use_WEB_use_API_OK');
  await expect(emailInput).toHaveValue(/@/, { timeout: 60000 });

  const emailvalue = await emailInput.inputValue();
  console.log('Email:', emailvalue);

  const n8nPage = await context.newPage();
  await n8nPage.goto('https://app.n8n.cloud/register', { waitUntil: 'domcontentloaded' });

  await n8nPage.locator('[type="email"]').fill(emailvalue);
  await n8nPage.locator('[type="submit"]').click();

  // ---------------- Wait for OTP Mail ----------------
  const otpMail = page.locator('text=/n8n|verification|code/i').first();
  await otpMail.waitFor({ timeout: 80000 });
  await otpMail.click();

  // ---------------- Read OTP (Retry Logic) ----------------
  let otp;
for (let i = 0; i < 8; i++) {
  const iframe = page.locator('iframe').first();

  if (await iframe.count() > 0) {
    const frame = await iframe.contentFrame();
    if (frame) {
      const text = await frame.locator('body').textContent();
      if (text && /\d{6}/.test(text)) {
        otp = text.match(/\d{6}/)[0];
        break;
      }
    }
  }

  console.log(`Retrying OTP read... attempt ${i + 1}`);
  await page.waitForTimeout(4000);
}

if (!otp) throw new Error('OTP not received');
  console.log('OTP:', otp);

  // ---------------- Submit OTP on n8n ----------------
const otpInputs = n8nPage.locator('input[type="text"]');
await expect(otpInputs).toHaveCount(6);

for (let i = 0; i < otp.length; i++) {
  await otpInputs.nth(i).fill(otp[i]);
}
await n8nPage.locator('[type="submit"]').click();
await n8nPage.locator('#name').fill('Ali',{ delay: 120 });
await n8nPage.locator('#username').fill('Bestway',{ delay: 120 });
await n8nPage.locator('#password').fill('Mian@5000',{ delay: 120 });
// await n8nPage.locator('[type="checkbox"]').first().click();

// 5. Submit Form

await n8nPage.locator('[type="checkbox"]').first().click();
// ---------------- CAPTCHA MANUAL + NEXT SCREEN WAIT ----------------

console.log('⚠️ Please solve CAPTCHA manually...');

// Jab tak next screen ka URL na aaye, wait karo
await n8nPage.waitForURL(
  'https://app.n8n.cloud/account/setup',
  {
    timeout: 300000, // 5 minutes manual captcha ke liye
  }
);
console.log('✅ Captcha solved & next screen loaded');

await n8nPage.locator('#register-button').click()
});