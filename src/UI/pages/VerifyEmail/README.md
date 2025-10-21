# Verify Email Page

## Overview

Email verification page with OTP (One-Time Password) input for user registration flow.

## Features

### ✅ OTP Input

- Ant Design OTP component with 6-digit input
- Auto-focus on first field
- Auto-submit when all 6 digits entered
- Large size for better UX

### ✅ Resend Functionality

- 60-second countdown timer
- Disabled state during countdown
- Visual feedback for remaining time
- Success message on resend

### ✅ Email Verification Flow

1. User registers on `/sign-up`
2. Redirected to `/verify-email` with email in state
3. Receives OTP code via email
4. Enters 6-digit code
5. Auto-login after successful verification
6. Redirected to home page

### ✅ Error Handling

- Validation for 6-digit OTP
- Redirect if no email provided
- User-friendly error messages
- API error handling

## Usage

### Navigation Flow

```typescript
// From SignUp page
navigate(Paths.VERIFY_EMAIL, {
  state: { email: "user@example.com" },
});
```

### Component Structure

```
VerifyEmail/
├── index.tsx          # Main component
├── index.module.css   # Styles
└── README.md          # Documentation
```

## Integration

### AuthProvider

The page uses `verifyEmail` method from AuthProvider:

```typescript
const { verifyEmail } = useAuth();

await verifyEmail({
  email: "user@example.com",
  otp: "123456",
});
```

### API Endpoint

```
POST /auth/verify-email
Body: { email: string, otp: string }
Response: { message, session, user }
```

## Styling

- Matches SignUp page design
- Uses AuthLayout for consistency
- Responsive design
- Custom OTP input styling
- Purple brand colors

## States

- **Loading**: During verification
- **Error**: Invalid OTP or API error
- **Resend Timer**: Countdown for resend
- **Success**: Redirects to home

## Security

- Email validation
- OTP length validation (6 digits)
- Auto-redirect if no email
- Secure token storage after verification
