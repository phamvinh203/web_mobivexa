---
type: srs-flows
feature: auth-test
updated: 2026-08-25
---

# Auth Test — Flows

## Flow: Đăng ký tài khoản
**Trigger**: User điền form đăng ký (email, mật khẩu, tên) và bấm "Đăng ký"
**Related UC**: TBD
**Related FR**: FR-auth-test-001
**Related E**: E-auth-test-001

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    participant Mail as Email Service

    User->>FE: Điền form đăng ký (email, password, tên)
    FE->>BE: POST /auth/register
    BE->>DB: SELECT user WHERE email=?
    DB-->>BE: kết quả kiểm tra

    alt Email chưa tồn tại
        BE->>DB: INSERT user (password hash)
        DB-->>BE: user_id
        BE->>Mail: Gửi email xác thực tài khoản
        Mail-->>BE: queued
        BE-->>FE: 201 Created
        FE-->>User: Thông báo "Kiểm tra email để xác thực"
    else Email đã tồn tại
        BE-->>FE: 409 Conflict
        FE-->>User: Hiển thị lỗi E-auth-test-001 "Email đã được sử dụng"
    end
```

## Flow: Đăng nhập
**Trigger**: User nhập email + mật khẩu và bấm "Đăng nhập"
**Related UC**: TBD
**Related FR**: FR-auth-test-002
**Related E**: E-auth-test-002, E-auth-test-003

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database

    User->>FE: Nhập email, mật khẩu
    FE->>BE: POST /auth/login
    BE->>DB: SELECT user WHERE email=?
    DB-->>BE: user record (hash, trạng thái)

    alt Tài khoản tồn tại và chưa bị khóa
        BE->>BE: So khớp password với hash
        alt Password đúng
            BE->>BE: Tạo JWT access token
            BE-->>FE: 200 OK + token
            FE-->>User: Redirect vào trang chủ/dashboard
        else Password sai
            BE-->>FE: 401 Unauthorized
            FE-->>User: Hiển thị lỗi E-auth-test-002 "Sai email hoặc mật khẩu"
        end
    else Tài khoản chưa xác thực email hoặc bị khóa
        BE-->>FE: 403 Forbidden
        FE-->>User: Hiển thị lỗi E-auth-test-003 "Tài khoản chưa xác thực/đã bị khóa"
    end
```

## Flow: Quên mật khẩu
**Trigger**: User bấm "Quên mật khẩu" và nhập email tại trang reset password
**Related UC**: TBD
**Related FR**: FR-auth-test-003
**Related E**: E-auth-test-004, E-auth-test-005

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    participant Mail as Email Service

    User->>FE: Nhập email tại trang "Quên mật khẩu"
    FE->>BE: POST /auth/forgot-password
    BE->>DB: SELECT user WHERE email=?
    DB-->>BE: kết quả kiểm tra

    alt Email tồn tại
        BE->>DB: Tạo reset token (có hạn 15 phút)
        DB-->>BE: token lưu thành công
        BE->>Mail: Gửi email chứa link reset password
        Mail-->>BE: queued
        BE-->>FE: 200 OK
        FE-->>User: Thông báo "Đã gửi link đặt lại mật khẩu"
    else Email không tồn tại
        BE-->>FE: 200 OK (thông báo chung, tránh lộ email tồn tại)
        FE-->>User: Thông báo "Nếu email tồn tại, bạn sẽ nhận được link"
    end

    User->>FE: Click link trong email, nhập mật khẩu mới
    FE->>BE: POST /auth/reset-password (token, new_password)
    BE->>DB: Kiểm tra token hợp lệ + còn hạn

    alt Token hợp lệ và còn hạn
        BE->>DB: UPDATE password hash mới
        DB-->>BE: cập nhật thành công
        BE-->>FE: 200 OK
        FE-->>User: Thông báo "Đặt lại mật khẩu thành công"
    else Token hết hạn hoặc không hợp lệ
        BE-->>FE: 400 Bad Request
        FE-->>User: Hiển thị lỗi E-auth-test-005 "Link đã hết hạn, vui lòng yêu cầu lại"
    end
```
