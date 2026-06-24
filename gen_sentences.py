# -*- coding: utf-8 -*-
# Sinh 1000 cau tieng Viet hop le: < 10 tu, thuan Viet co dau
import json, random

random.seed(42)

chu_ngu = [
    "Con mèo", "Chú chó", "Bố tôi", "Mẹ em", "Anh ấy", "Chị gái", "Em bé",
    "Ông nội", "Bà ngoại", "Thầy giáo", "Cô giáo", "Bạn tôi", "Người nông dân",
    "Cô bé", "Cậu học trò", "Bác sĩ", "Chú bộ đội", "Người thợ", "Đàn gà",
    "Dòng sông", "Cánh đồng", "Bầu trời", "Mặt trời", "Con thuyền", "Cô gái",
    "Chàng trai", "Gia đình tôi", "Lớp học", "Khu vườn", "Ngôi trường",
]
vi_ngu = [
    "đang chạy nhanh", "hát rất hay", "cười thật tươi", "làm việc chăm chỉ",
    "học bài mỗi ngày", "ngủ rất ngon", "ăn cơm với nhau", "chơi đùa vui vẻ",
    "đi học mỗi sáng", "trồng cây xanh tốt", "kêu vang cả xóm", "bay lượn trên cao",
    "tỏa sáng rực rỡ", "chảy ra biển lớn", "nở hoa thơm ngát", "reo vui trước gió",
    "giúp đỡ mọi người", "nấu ăn rất ngon", "kể chuyện cổ tích",
    "vẽ tranh phong cảnh", "trông rất khỏe mạnh", "bước đi chậm rãi",
    "mỉm cười hạnh phúc",
]
trang_ngu = [
    "", "", "",
    "mỗi ngày", "vào buổi sáng", "dưới ánh nắng", "giữa mùa xuân",
    "bên dòng sông", "trong khu vườn", "trên cánh đồng", "lúc hoàng hôn",
    "giữa trưa hè", "vào ngày nghỉ", "sau cơn mưa", "trước sân nhà",
]

cau_co_dinh = [
    "Hôm nay trời nắng rất đẹp",
    "Mưa rơi trên mái nhà cũ",
    "Gió thổi qua cánh đồng lúa",
    "Trẻ em đang vui chơi ngoài sân",
    "Chim hót líu lo trên cây cao",
    "Hoa nở rộ khắp cả khu vườn",
    "Ánh trăng sáng tỏ cả đêm khuya",
    "Sóng vỗ bờ cát trắng xóa",
    "Núi non trùng điệp xa tít tắp",
    "Quê hương tôi đẹp như tranh vẽ",
    "Tiếng chuông chùa ngân nga buổi chiều",
    "Khói bếp bay lên giữa trưa hè",
    "Đàn trâu gặm cỏ bên bờ ao",
    "Cô bé cười tươi như nắng mai",
    "Cha mẹ luôn yêu thương con cái",
    "Học tập chăm chỉ sẽ thành công",
    "Đoàn kết làm nên sức mạnh lớn",
    "Sách là người bạn thân thiết nhất",
    "Lao động giúp ta thêm yêu đời",
    "Bạn bè cùng nhau vượt khó khăn",
]

# Câu ngắn (2-4 từ) cho độ khó Dễ
cau_ngan = [
    "Trời mưa rồi", "Mặt trời mọc", "Gió thổi mạnh", "Chim đang hót",
    "Hoa nở rồi", "Em yêu mẹ", "Bé đi học", "Mèo bắt chuột",
    "Cá bơi tung tăng", "Nắng vàng rực rỡ", "Trăng tròn vành vạnh",
    "Lá vàng rơi rụng", "Sông chảy hiền hòa", "Núi cao chót vót",
    "Biển xanh bao la", "Cây cao bóng mát", "Gà gáy ó o",
    "Trẻ em vui chơi", "Bà kể chuyện", "Ông trồng cây",
    "Mẹ nấu cơm", "Cha đọc báo", "Chị quét nhà", "Anh học bài",
    "Bạn bè thân thiết", "Quê hương yêu dấu", "Mùa xuân ấm áp",
    "Mùa hè oi ả", "Mùa thu mát mẻ", "Mùa đông lạnh giá",
    "Học hành chăm chỉ", "Lao động vinh quang", "Nước chảy đá mòn",
    "Sách rất bổ ích", "Có công mài sắt", "Chăm làm mau giỏi",
]

def hop_le(s):
    tu = s.split()
    return 0 < len(tu) < 10

seen = set()
out = []

for c in cau_co_dinh + cau_ngan:
    if hop_le(c) and c.lower() not in seen:
        seen.add(c.lower())
        out.append(c)

thu = 0
while len(out) < 1000 and thu < 200000:
    thu += 1
    s = random.choice(chu_ngu) + " " + random.choice(vi_ngu)
    tn = random.choice(trang_ngu)
    if tn:
        s = s + " " + tn
    if hop_le(s) and s.lower() not in seen:
        seen.add(s.lower())
        out.append(s)

out = out[:1000]
data = [{"id": i + 1, "text": t} for i, t in enumerate(out)]
with open("sentences.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=0)
print("Da sinh", len(data), "cau")
