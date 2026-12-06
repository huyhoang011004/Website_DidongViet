---
name: compact
description: Tạo State Card cô đọng ngữ cảnh kỹ thuật để bàn giao sang phiên mới hoặc chuẩn bị chạy /compact gốc của CLI.
---

# Context Compaction & Handoff Skill (/compact)

Nhiệm vụ: chắt lọc ground truth của phiên làm việc hiện tại thành một **Bản Mỏ Neo Ngữ Cảnh (Compact State Card)** siêu gọn (**25–40 dòng**) nhằm bàn giao sang phiên mới hoặc kết hợp với lệnh `/compact` gốc của hệ thống để giải phóng context window. Viết bằng tiếng Việt, giữ identifier/thuật ngữ kỹ thuật bằng tiếng Anh.

### RÀNG BUỘC CỐT LÕI

1. **CHỈ-ĐỌC & NHANH:** Chỉ chạy tối đa `git status`, `git log -n 3 --oneline` và đọc header của plan mới nhất trong `.agents/docs/plans/`. Không chạy build/test nặng, không sửa code.
2. **ANTI-BLOAT:** Giới hạn 25–40 dòng theo đúng 4 khối bên dưới; cấm dán code, diff hay log terminal.
3. **GIỮ BẤT BIẾN:** Bảo toàn các quyết định kỹ thuật, file đang dở, lỗi baseline đã biết và bước tiếp theo.

### MẪU COMPACT STATE CARD

```markdown
### 🧭 COMPACT STATE CARD (HANDOFF)

#### 1. 📌 Hiện Trạng Hệ Thống
- **Repo & Branch:** `<tên dự án>` (`<branch>`) | Commit: `<short-hash>` | Working tree: `<clean / danh sách file đang sửa>`
- **Verify Gần Nhất:** `<Pass / Chưa chạy / Fail tại ...>`
- **Plan Hiện Tại:** `plan<N>.md` (`<Draft / In progress / Done>`)

#### 2. 🎯 Vừa Hoàn Thành
- <Tóm tắt việc 1 trong 1 câu>
- <Tóm tắt việc 2 trong 1 câu>

#### 3. 🧠 Quyết Định & Bất Biến Cần Nhớ (Invariants)
- [Architecture / DB]: <Quy ước hoặc schema vừa chốt>
- [Constraint / Bug]: <Ràng buộc hoặc lỗi baseline cần tránh>

#### 4. 🚀 Bước Tiếp Theo
- <Hành động kế tiếp cụ thể: ví dụ chạy `/act`, `/review`, hoặc mở phiên mới>
```

Cuối thẻ đính kèm gợi ý:
> 💡 *Nếu vẫn tiếp tục trong cùng phiên CLI này, hãy gõ `/compact` gốc của hệ thống để nén lịch sử hội thoại; nếu chuyển chủ đề mới hoàn toàn, hãy mở phiên mới và dán State Card này làm ngữ cảnh đầu.*
