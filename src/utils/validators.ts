/**
 * Validator dùng chung cho react-hook-form.
 *
 * Quy ước: trả về CHUỖI LỖI khi sai, undefined khi hợp lệ. RHF coi `undefined`
 * (và `true`) là hợp lệ, chuỗi là message lỗi — nên validator một tham số cắm
 * thẳng vào được:
 *
 *   {...register('email', { validate: validateEmail })}
 *
 * Regex và ngưỡng bám sát validator của BE (auth.validator.ts, user.validator.ts)
 * để FE chặn trước, không để người dùng bấm submit rồi mới nhận 400.
 */

// Giống EMAIL_RE trong be_mobivexa/src/validators/auth.validator.ts
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// Giống PHONE_RE trong be_mobivexa/src/validators/user.validator.ts
const PHONE_RE = /^(0|\+84)[0-9]{8,10}$/
const OTP_RE = /^\d{6}$/

const MIN_FULL_NAME_LENGTH = 2
const MIN_PASSWORD_LENGTH = 8

export function validateEmail(value: string): string | undefined {
  if (!value?.trim()) return 'Vui lòng nhập email'
  if (!EMAIL_RE.test(value.trim())) return 'Email không hợp lệ'
  return undefined
}

/** Dùng cho hồ sơ và sổ địa chỉ — nới đúng bằng BE, chấp nhận cả đầu số +84. */
export function validatePhone(value: string): string | undefined {
  if (!value?.trim()) return 'Vui lòng nhập số điện thoại'
  if (!PHONE_RE.test(value.trim())) return 'Số điện thoại không hợp lệ'
  return undefined
}

export function validateFullName(value: string): string | undefined {
  if (!value?.trim()) return 'Vui lòng nhập họ tên'
  if (value.trim().length < MIN_FULL_NAME_LENGTH) {
    return `Họ tên phải có ít nhất ${MIN_FULL_NAME_LENGTH} ký tự`
  }
  return undefined
}

/** Dùng cho ĐẶT mật khẩu mới (đăng ký, đổi mật khẩu, reset). */
export function validatePassword(value: string): string | undefined {
  if (!value) return 'Vui lòng nhập mật khẩu'
  if (value.length < MIN_PASSWORD_LENGTH) {
    return `Mật khẩu phải có ít nhất ${MIN_PASSWORD_LENGTH} ký tự`
  }
  return undefined
}

/**
 * Dùng cho form ĐĂNG NHẬP — cố tình KHÔNG kiểm tra độ dài.
 * BE cũng chỉ check rỗng (validateLogin), vì tài khoản tạo từ trước có thể còn
 * mật khẩu ngắn hơn 8 ký tự; chặn ở FE sẽ khóa luôn không cho họ đăng nhập.
 */
export function validateLoginPassword(value: string): string | undefined {
  if (!value) return 'Vui lòng nhập mật khẩu'
  return undefined
}

export function validateConfirmPassword(password: string, value: string): string | undefined {
  if (!value) return 'Vui lòng nhập lại mật khẩu'
  if (value !== password) return 'Mật khẩu nhập lại không khớp'
  return undefined
}

/** OTP quên mật khẩu: đúng 6 chữ số, hạn 15 phút (validateResetPassword ở BE). */
export function validateOtp(value: string): string | undefined {
  if (!value?.trim()) return 'Vui lòng nhập mã OTP'
  if (!OTP_RE.test(value.trim())) return 'Mã OTP phải là 6 chữ số'
  return undefined
}
