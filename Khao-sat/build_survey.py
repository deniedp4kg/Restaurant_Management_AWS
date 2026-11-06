from pathlib import Path
from html import escape as E
import json

ROOT = Path(__file__).resolve().parent
TITLE = 'Khảo sát hoạt động và nhu cầu cải thiện quản lý công trình'
INTRO = 'Kính gửi Anh/Chị, nhóm chúng tôi muốn tìm hiểu cách công ty đang làm việc, những khó khăn thực tế và công việc nên ưu tiên cải thiện. Kết quả sẽ giúp lựa chọn một công cụ nhỏ để nhóm 4 người có thể xây dựng và thử nghiệm trong khoảng 1 tháng. Khảo sát này chưa phải cam kết triển khai toàn bộ hệ thống.'
GUIDE = 'Thời gian dự kiến 25–35 phút. Vui lòng trả lời theo tình hình 3 tháng gần nhất, hoặc công trình gần nhất nếu thời gian đó không có hoạt động. Có thể dùng số ước lượng và ghi rõ; chọn “Chưa rõ” hoặc “Không áp dụng” khi phù hợp. Không cần cung cấp tên khách hàng, giá hợp đồng chính xác hay tài liệu nhạy cảm.'

S = []
def section(title, intro=''):
    block = {'title': title, 'intro': intro, 'questions': []}
    S.append(block)
def q(n, title, hint='', fields=None, choices=None, mode='multi', rows=None):
    S[-1]['questions'].append(dict(n=n, title=title, hint=hint, fields=fields or [], choices=choices or [], mode=mode, rows=rows or []))

section('A Thông tin công ty và cách làm việc')
q(1, 'Anh/Chị đang phụ trách công việc gì trong công ty?', fields=[('Tên công ty hoặc tên viết tắt — có thể bỏ trống', 1), ('Vai trò và những việc Anh/Chị trực tiếp phụ trách', 2)])
q(2, 'Công ty thường nhận những loại công việc và công trình nào?', 'Chọn các mục phù hợp, bổ sung nếu chưa có trong danh sách.', choices=['Tổng thầu thi công','Thi công một phần hoặc thầu phụ','Quản lý hoặc giám sát công trình','Thiết kế và thi công','Sửa chữa hoặc cải tạo'], fields=[('Loại công trình thường làm, địa bàn và công việc khác — ví dụ nhà xưởng, kho, nhà ở', 2)])
q(3, 'Quy mô hoạt động hiện tại của công ty như thế nào?', 'Có thể ghi khoảng ước lượng; không cần cung cấp doanh thu.', fields=[('Số công trình đang làm cùng lúc; thời gian thường kéo dài của một công trình', 1), ('Số người ở văn phòng; số người ngoài công trường; số tổ đội hoặc nhà thầu phụ thường phối hợp', 2)])
q(4, 'Những ai phụ trách các công việc chính?', 'Ghi chức danh hoặc bộ phận. Nếu một người kiêm nhiều việc hoặc thuê bên ngoài, vui lòng ghi rõ.', fields=[('Điều hành công trường và phân công nhân công', 1), ('Mua vật tư, theo dõi chi phí và thanh toán', 1), ('Bản vẽ, chất lượng, hồ sơ và làm việc với chủ đầu tư/cơ quan liên quan', 1)])
q(5, 'Thông tin và công việc hiện được ghi nhận, trao đổi ở đâu?', choices=['Trao đổi trực tiếp hoặc điện thoại','Zalo hoặc ứng dụng nhắn tin','Sổ tay hoặc giấy tờ','Excel hoặc Word','Email','Thư mục dùng chung hoặc lưu trữ trực tuyến','Phần mềm chuyên dụng'], fields=[('Công cụ khác; nơi đang giữ thông tin được coi là bản chính hoặc mới nhất', 2)])

section('B Những khó khăn cần ưu tiên', 'Trả lời câu 6 trước khi đọc danh sách ở câu 7 để ghi nhận đúng vấn đề Anh/Chị đang nghĩ đến.')
q(6, 'Gần đây, việc gì khiến Anh/Chị mất thời gian, phải nhắc lại hoặc lo lắng nhiều nhất?', 'Nêu 1–3 việc bằng cách diễn đạt của Anh/Chị. Nếu chưa thấy vấn đề đáng kể, có thể ghi như vậy.', fields=[('Những việc gây khó khăn nhất', 3)])
areas = ['Nắm tiến độ và tổng hợp báo cáo công trường','Giao việc, bàn giao và theo dõi người chịu trách nhiệm','Lập nhu cầu vật tư và duyệt mua','So sánh báo giá và chọn nhà cung cấp','Theo dõi giao nhận, tồn kho và thất thoát vật tư','Phân công tổ đội, ngày công và nhân công','Thay đổi bản vẽ, phạm vi hoặc khối lượng phát sinh','Chất lượng thi công, sai sót và làm lại','An toàn lao động và ghi nhận sự cố','Họp, thống nhất quyết định và theo dõi cam kết','Hồ sơ, giấy phép, nghiệm thu và bàn giao','Chi phí, tạm ứng, thanh toán và công nợ']
q(7, 'Mức độ khó khăn trong từng công việc dưới đây là bao nhiêu?', 'Mỗi dòng chọn một mức. “Chưa rõ” khác với “Không có khó khăn”; “Không áp dụng” nghĩa là công ty không thực hiện công việc này.', rows=areas)
q(8, 'Trong các khó khăn trên, ba việc nào cần xử lý trước?', 'Xếp theo mức ưu tiên. Có thể ghi dưới ba việc; chưa cần nghĩ đến phần mềm.', fields=[('Ưu tiên 1 và lý do', 2), ('Ưu tiên 2 và lý do', 1), ('Ưu tiên 3 và lý do', 1)])

section('C Làm rõ một vấn đề thực tế', 'Chỉ chọn vấn đề ưu tiên số 1 ở câu 8 để trả lời phần này. Nếu chưa có vấn đề rõ ràng, có thể bỏ qua và chuyển sang phần D.')
q(9, 'Lần gần nhất vấn đề này xảy ra là khi nào và chuyện gì đã diễn ra?', 'Ví dụ thực tế sẽ hữu ích hơn nhận xét chung. Có thể dùng tên “Công trình A” thay cho tên thật.', fields=[('Thời điểm và bối cảnh', 1), ('Việc đáng lẽ phải xảy ra; việc thực tế đã xảy ra; ai hoặc bộ phận nào bị ảnh hưởng', 3)])
q(10, 'Vấn đề tương tự xảy ra thường xuyên đến mức nào?', 'Chọn một mức; nếu mới có một lần, vui lòng ghi rõ.', choices=['Gần như hằng ngày','Vài lần mỗi tuần','Vài lần mỗi tháng','Thỉnh thoảng theo giai đoạn công trình','Mới xảy ra một lần','Chưa rõ'], mode='single', fields=[('Số lần ước lượng trong 3 tháng hoặc trong công trình gần nhất, nếu biết', 1)])
q(11, 'Vấn đề gây hậu quả cụ thể gì?', 'Ghi số thực tế nếu có, nếu không có thể ước lượng hoặc ghi “Chưa rõ”. Không cần cố gắng quy đổi tất cả sang tiền.', fields=[('Thời gian mất thêm hoặc số ngày chậm; những người phải tham gia xử lý', 2), ('Chi phí phát sinh, làm lại, tranh cãi, chất lượng hoặc hậu quả khác', 2), ('Cơ sở ước lượng — ví dụ tin nhắn, nhật ký, hóa đơn, kinh nghiệm; có thể ghi “Chưa có số liệu”', 1)])
q(12, 'Công việc này hiện đi qua những bước và những người nào?', 'Mô tả từ lúc phát sinh đến lúc hoàn tất. Với mỗi bước, ghi: ai làm → nhận thông tin từ đâu → chuyển cho ai hoặc lưu ở đâu. Đánh dấu bước hay phải chờ hoặc làm lại.', fields=[('Các bước hiện tại, bao gồm người kiểm tra hoặc phê duyệt', 5)])
q(13, 'Công ty đang xử lý tình huống này bằng cách nào, và vì sao nó vẫn xảy ra?', 'Phân biệt điều đã biết với suy đoán. Nguyên nhân có thể liên quan thông tin, trách nhiệm, quy trình, nhân lực, đối tác hoặc yếu tố khác.', fields=[('Cách xử lý hiện tại; phần nào đang hoạt động tốt và cần giữ lại', 2), ('Nguyên nhân Anh/Chị cho là chính; bằng chứng hoặc điều cần tìm hiểu thêm', 2)])
q(14, 'Nếu có thông tin sớm hơn, Anh/Chị cần biết điều gì để quyết định hoặc xử lý?', fields=[('Thông tin cần biết, ai có thông tin đó và cần nhận vào thời điểm nào', 2), ('Nếu chỉ thay đổi quy trình hoặc phân công rõ hơn, vấn đề đã giảm được chưa? Vì sao?', 2)])

section('D Kết quả mong muốn và giới hạn')
q(15, 'Nếu chỉ cải thiện một công việc trong tháng tới, Anh/Chị chọn việc nào?', 'Có thể chọn “Chưa cần công cụ mới”. Ưu tiên mô tả kết quả mong muốn, chưa cần nêu tên phần mềm hay công nghệ.', fields=[('Công việc được chọn và điều cần tốt hơn so với hiện tại', 2), ('Những việc chưa cần đưa vào giai đoạn đầu; điều đang làm tốt cần giữ nguyên', 2)])
q(16, 'Sau 2–4 tuần dùng thử, dấu hiệu nào cho thấy công cụ có ích?', 'Chọn 1–2 cách đo đơn giản, ví dụ thời gian lập báo cáo hoặc số yêu cầu bị bỏ sót. Mục tiêu do Anh/Chị đề xuất; chưa có số gốc thì ghi “Cần đo trước”.', fields=[('Cách đo thứ nhất — hiện tại / mức mong muốn / người có thể xác nhận', 2), ('Cách đo thứ hai, nếu cần — hiện tại / mức mong muốn / người có thể xác nhận', 2)])
q(17, 'Ai cần nhập, kiểm tra, duyệt và xem thông tin của công việc được chọn?', 'Ghi theo chức danh hoặc bộ phận. Nêu riêng quyền của chủ đầu tư, nhà cung cấp và nhà thầu phụ nếu cần.', fields=[('Người nhập; người kiểm tra hoặc duyệt; người chỉ cần xem', 2), ('Thông tin nào chỉ một số người được xem? Có cần lưu lịch sử thay đổi hoặc phê duyệt không?', 2)])

section('E Điều kiện để có thể áp dụng', 'Phần này giúp lựa chọn giải pháp vừa sức và tránh tạo thêm việc nhập liệu cho công ty.')
q(18, 'Những người trực tiếp sử dụng có điều kiện cập nhật thông tin thế nào?', choices=['Chủ yếu dùng điện thoại','Có máy tính tại văn phòng','Có máy tính tại công trường','Mạng ổn định','Mạng yếu hoặc có lúc mất mạng','Chưa rõ'], fields=[('Vai trò nào sẽ cập nhật; khi nào thuận tiện; có thể dành khoảng bao nhiêu phút mỗi ngày?', 2), ('Ngôn ngữ, kỹ năng sử dụng, ảnh/giọng nói hoặc yêu cầu thuận tiện khác', 1)])
q(19, 'Công ty đã từng thử thay đổi cách quản lý hoặc sử dụng công cụ nào chưa?', choices=['Chưa từng thử','Đã thử và vẫn đang dùng','Đã thử nhưng dừng hoặc ít người dùng','Chưa rõ'], mode='single', fields=[('Nếu đã thử: công cụ/cách làm, điều hữu ích và lý do chưa đáp ứng hoặc bị bỏ', 2)])
q(20, 'Điều gì có thể khiến nhân viên khó sử dụng một công cụ mới?', 'Chọn các lý do thực sự phù hợp; không mặc định nhân viên cần thay đổi.', choices=['Phải nhập lại thông tin đã có ở nơi khác','Thao tác khó hoặc mất nhiều thời gian','Không rõ ai chịu trách nhiệm cập nhật','Chưa thấy lợi ích cho người trực tiếp sử dụng','Không đủ thiết bị hoặc kết nối','Lo ngại ai được xem dữ liệu','Thiếu người hướng dẫn và hỗ trợ','Chưa thấy trở ngại đáng kể'], fields=[('Trở ngại khác và thay đổi nào sẽ giúp việc áp dụng dễ hơn', 2)])
q(21, 'Công ty có thể cung cấp loại dữ liệu mẫu nào để nhóm tìm hiểu?', 'Chỉ ghi loại tài liệu ở bước này, chưa cần gửi. Có thể che tên, số tiền và thông tin nhạy cảm; hoặc dùng mẫu trống/dữ liệu giả.', choices=['Báo cáo hoặc nhật ký công trường','Phiếu yêu cầu vật tư và báo giá','Bảng giao nhận hoặc tồn kho','Biên bản họp và danh sách giao việc','Bảng nhân công hoặc phân công tổ đội','Danh mục hồ sơ hoặc biểu mẫu','Chỉ có thể cung cấp mẫu trống/dữ liệu giả','Chưa thể chia sẻ'], fields=[('Ai có thể cho phép sử dụng dữ liệu? Thông tin nào không được đưa lên hệ thống trực tuyến?', 2)])
q(22, 'Anh/Chị có sẵn sàng cho thử nghiệm nhỏ nếu phạm vi phù hợp không?', 'Chọn một mức. Việc trả lời không tạo cam kết mua hoặc triển khai.', choices=['Có thể thử tại một công trình hoặc bộ phận','Có thể xem bản mẫu và góp ý, chưa dùng dữ liệu thật','Cần trao đổi nội bộ trước','Chưa phù hợp thời điểm này'], mode='single', fields=[('Nếu có thể thử: loại công trình/bộ phận, số người dùng và thời điểm phù hợp', 2), ('Ai có thể góp ý và ai quyết định cho dùng thử? Có thể trao đổi khoảng 20 phút mỗi tuần không?', 2)])
q(23, 'Nếu công cụ hữu ích, công ty có thể duy trì như thế nào?', 'Có thể bỏ trống nếu chưa xác định. Chi phí ở đây là vận hành và hỗ trợ sau thử nghiệm, không phải báo giá từ nhóm.', fields=[('Vai trò có thể quản lý tài khoản, hướng dẫn người dùng và tiếp nhận lỗi sau thử nghiệm', 2), ('Khả năng duy trì chi phí: chưa xác định / cần miễn phí / có ngân sách dự kiến; khoảng ngân sách nếu muốn chia sẻ', 1), ('Yêu cầu về xuất dữ liệu, sao lưu hoặc lấy lại dữ liệu khi ngừng dùng', 1)])
q(24, 'Còn điều gì nhóm cần biết trước khi đề xuất giải pháp?', fields=[('Mối lo, yêu cầu bắt buộc, giai đoạn không nên triển khai hoặc người nên trao đổi thêm', 3)])

end = 'Cảm ơn Anh/Chị đã dành thời gian. Sau khảo sát, nhóm sẽ tổng hợp lại vấn đề ưu tiên, người sử dụng và kết quả mong muốn để Anh/Chị xác nhận trước khi đề xuất phạm vi xây dựng.'

md = [f'# {TITLE}', INTRO, GUIDE, 'Hướng dẫn: đánh dấu các lựa chọn phù hợp; câu ghi “Chọn một” chỉ chọn một đáp án. Có thể trả lời trực tiếp dưới mỗi câu hoặc dùng làm kịch bản trao đổi.']
html_sections=[]
ratings=['Chưa chọn','Không có khó khăn','Ít ảnh hưởng','Ảnh hưởng đáng kể','Cản trở nghiêm trọng','Chưa rõ','Không áp dụng']
for sec in S:
    md += ['## '+sec['title'], sec['intro']]
    chunks=[f'<section><h2>{E(sec["title"])}</h2><p class="section-intro">{E(sec["intro"])}</p>']
    for item in sec['questions']:
        n=item['n']; title=f'{n}. {item["title"]}'
        md += ['### '+title, item['hint']]
        chunks += [f'<article class="question" data-number="{n}"><h3>{E(title)}</h3>']
        if item['hint']: chunks += [f'<p class="hint">{E(item["hint"])}</p>']
        if item['choices']:
            chunks += ['<fieldset><legend>'+('Chọn một đáp án' if item['mode']=='single' else 'Có thể chọn nhiều đáp án')+'</legend><div class="choices">']
            for i, c in enumerate(item['choices']):
                typ='radio' if item['mode']=='single' else 'checkbox'
                chunks += [f'<label class="option"><input type="{typ}" name="q{n}_choice" value="{E(c)}"> <span>{E(c)}</span></label>']
                md += ['- [ ] '+c]
            chunks += ['</div></fieldset>']
        if item['rows']:
            md += ['Mỗi dòng chọn: Không có khó khăn / Ít ảnh hưởng / Ảnh hưởng đáng kể / Cản trở nghiêm trọng / Chưa rõ / Không áp dụng.']
            chunks += ['<div class="rating-list">']
            for i, r in enumerate(item['rows']):
                ident=f'q{n}_rating{i}'
                chunks += [f'<div class="rating-row"><label for="{ident}">{E(r)}</label><select id="{ident}" name="{ident}">'+''.join(f'<option value="{E(v) if j else ""}">{E(v)}</option>' for j,v in enumerate(ratings))+'</select><span class="print-rating">Không khó / Ít / Đáng kể / Nghiêm trọng / Chưa rõ / Không áp dụng</span></div>']
                md += [f'- {r}: ………………………………']
            chunks += ['</div>']
        for j,(label, lines) in enumerate(item['fields']):
            ident=f'q{n}_field{j}'
            chunks += [f'<div class="answer"><label for="{ident}">{E(label)}</label><textarea id="{ident}" name="{ident}" rows="{lines}" aria-label="{E(label)}"></textarea></div>']
            md += [f'**{label}:**', '................................................................................']
        chunks += ['</article>']
    chunks += ['</section>']
    html_sections.append('\n'.join(chunks))
md += [end]
(ROOT/'Khao-sat-cong-ty-thi-cong.md').write_text('\n\n'.join(x for x in md if x), encoding='utf-8')

css='''
:root{color-scheme:light;--ink:#17212b;--muted:#52606d;--line:#c9d2d9;--accent:#245b70}
*{box-sizing:border-box}body{margin:0;background:#eff3f5;color:var(--ink);font:16px/1.65 "Segoe UI",Arial,sans-serif}
main{max-width:940px;margin:32px auto 60px;background:white;padding:48px 60px;border:1px solid #dbe2e7;border-radius:8px}
h1{font-size:30px;line-height:1.3;max-width:750px;margin:0 0 22px;color:#000}h2{font-size:22px;margin:0 0 12px;color:#000}h3{font-size:17px;line-height:1.5;margin:0 0 8px;color:#000}
p{margin:0 0 14px}.intro{font-size:17px}.guidance,.hint,.section-intro{color:var(--muted)}.hint{font-size:14px;margin-bottom:12px}.section-intro:empty{display:none}
section{margin-top:42px;padding-top:24px;border-top:1px solid var(--line)}.question{margin:26px 0 32px}.answer{margin-top:13px}.answer>label{display:block;font-size:14px;margin-bottom:6px}
textarea{display:block;width:100%;min-height:46px;resize:vertical;border:1px solid #b9c5ce;border-radius:4px;padding:10px 12px;font:16px/1.5 "Segoe UI",Arial,sans-serif;color:#18222c;background:#fff}
textarea:focus,select:focus{outline:2px solid #377992;outline-offset:2px}fieldset{padding:0;border:0;margin:14px 0}legend{font-size:13px;color:var(--muted);margin-bottom:8px}.choices{display:grid;grid-template-columns:1fr 1fr;gap:8px 22px}.option{display:flex;gap:8px;align-items:flex-start;font-size:15px;cursor:pointer}.option input{width:18px;height:18px;flex-shrink:0;margin:4px 0 0;accent-color:var(--accent)}
.rating-list{border-top:1px solid var(--line)}.rating-row{display:grid;grid-template-columns:1fr 220px;gap:16px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}select{max-width:100%;border:1px solid #b9c5ce;border-radius:4px;padding:9px;font:14px "Segoe UI",Arial,sans-serif;background:white}.print-rating{display:none}
.toolbar{position:sticky;top:0;z-index:2;padding:12px 20px;background:#fff;border-bottom:1px solid var(--line);display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:wrap}button{font:600 14px "Segoe UI",Arial,sans-serif;padding:10px 16px;background:#245b70;color:#fff;border:1px solid #245b70;border-radius:5px;cursor:pointer}button.secondary{background:white;color:#245b70}.save-note{font-size:13px;max-width:360px;margin:0;color:#52606d}.closing{margin-top:36px}.privacy{font-size:13px;color:#52606d}#status{font-size:13px;color:#245b70;min-height:20px;margin-top:10px}.print-value{display:none}
@media(max-width:650px){main{margin:0;padding:26px 20px;border:0;border-radius:0}h1{font-size:26px}.choices{grid-template-columns:1fr}.rating-row{grid-template-columns:1fr;gap:6px}.toolbar{position:static}select{width:100%}}
@media print{@page{size:A4;margin:16mm 17mm}body{background:white;font-size:10.5pt;line-height:1.4}main{max-width:none;margin:0;padding:0;border:0}h1{font-size:21pt;max-width:none}h2{font-size:15pt;break-after:avoid}h3{font-size:11.5pt;break-after:avoid}.intro{font-size:11pt}.toolbar,#status,.privacy{display:none}.guidance,.hint,.section-intro{font-size:9.5pt;color:#333}section{margin-top:20px;padding-top:12px}.question{margin:16px 0;break-inside:avoid}.question:has(.rating-list){break-inside:auto}.answer{margin-top:8px}.answer>label{font-size:9.5pt}.choices{gap:5px 16px}.option{font-size:10pt}.option input{width:13px;height:13px;margin-top:3px}.rating-row{grid-template-columns:1fr 1fr;padding:8px 0;break-inside:avoid;font-size:9.5pt}select{display:none}.print-rating{display:block;font-size:8.5pt}.print-value{display:block;white-space:pre-wrap;overflow-wrap:anywhere;border-bottom:1px solid #bbb;padding:4px 0;min-height:25px}textarea{display:none}legend{font-size:9pt}.closing{margin-top:12px;font-size:9.5pt}.section-intro{break-after:avoid}.question[data-number="24"]{break-after:avoid}}
'''
js='''
let dirty=false;
const form=document.getElementById('survey');
const status=document.getElementById('status');
function syncPrint(){
  form.querySelectorAll('textarea').forEach(el=>{let p=el.nextElementSibling;if(!p||!p.classList.contains('print-value')){p=document.createElement('div');p.className='print-value';el.after(p)}p.textContent=el.value;p.style.minHeight=(Number(el.rows)*18)+'px';});
  form.querySelectorAll('select').forEach(el=>{const span=el.nextElementSibling;span.textContent=el.value||'Không khó / Ít / Đáng kể / Nghiêm trọng / Chưa rõ / Không áp dụng';});
}
form.addEventListener('input',()=>{dirty=true;status.textContent='Có thay đổi chưa lưu. Hãy lưu bản đã điền trước khi đóng trang.';syncPrint();});
window.addEventListener('beforeprint',syncPrint);
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
function download(name,content,type){const blob=new Blob([content],{type});const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);}
document.getElementById('save').addEventListener('click',()=>{
  syncPrint();
  const copy=document.documentElement.cloneNode(true);
  copy.querySelectorAll('textarea').forEach(el=>{el.textContent=document.getElementById(el.id).value;});
  const originalInputs=[...form.querySelectorAll('input')];
  copy.querySelectorAll('#survey input').forEach((el,i)=>{if(originalInputs[i].checked)el.setAttribute('checked','');else el.removeAttribute('checked');});
  copy.querySelectorAll('select').forEach(el=>{const v=document.getElementById(el.id).value;[...el.options].forEach(o=>{if(o.value===v)o.setAttribute('selected','');else o.removeAttribute('selected');});});
  copy.querySelector('#status').textContent='Bản câu trả lời đã lưu. Có thể tiếp tục chỉnh sửa và lưu bản mới.';
  download('Khao-sat-da-dien.html','<!doctype html>\\n'+copy.outerHTML,'text/html;charset=utf-8');dirty=false;status.textContent='Đã tạo bản tải xuống. Kiểm tra thư mục tải xuống trước khi đóng trang.';
});
document.getElementById('txt').addEventListener('click',()=>{
  const lines=[document.title,'Ngày xuất: '+new Date().toLocaleDateString('vi-VN'),''];
  form.querySelectorAll('section').forEach(s=>{lines.push(s.querySelector('h2').textContent,'');s.querySelectorAll('.question').forEach(q=>{lines.push(q.querySelector('h3').textContent);const checks=[...q.querySelectorAll('input:checked')].map(e=>e.value);if(q.querySelector('input'))lines.push('Lựa chọn: '+(checks.join('; ')||'Chưa trả lời'));q.querySelectorAll('select,textarea').forEach(e=>{lines.push(q.querySelector('label[for="'+e.id+'"]').textContent+': '+(e.value.trim()||'Chưa trả lời'));});lines.push('');});});
  download('Cau-tra-loi-khao-sat.txt','\\uFEFF'+lines.join('\\n'),'text/plain;charset=utf-8');status.textContent='Đã xuất câu trả lời dạng văn bản. Dùng nút Lưu bản đã điền nếu muốn tiếp tục sửa sau.';
});
document.getElementById('print').addEventListener('click',()=>{syncPrint();window.print();});
syncPrint();
'''
html=f'''<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{E(TITLE)}</title><style>{css}</style></head><body>
<div class="toolbar"><button id="save" type="button">Lưu bản đã điền</button><button id="txt" class="secondary" type="button">Xuất câu trả lời</button><button id="print" class="secondary" type="button">In hoặc lưu PDF</button><p class="save-note">Câu trả lời chưa tự lưu. Hãy lưu bản đã điền để tiếp tục sửa hoặc gửi lại cho nhóm.</p></div>
<main><header><h1>{E(TITLE)}</h1><p class="intro">{E(INTRO)}</p><p class="guidance">{E(GUIDE)}</p><p class="privacy">Biểu mẫu hoạt động ngay trên thiết bị, không tự gửi dữ liệu qua mạng. Anh/Chị chủ động lưu và gửi bản trả lời. Có thể in để điền tay.</p><div id="status" role="status" aria-live="polite"></div></header>
<form id="survey">{''.join(html_sections)}</form><p class="closing">{E(end)}</p></main><script>{js}</script></body></html>'''
(ROOT/'Khao-sat-cong-ty-thi-cong.html').write_text(html, encoding='utf-8')
print(json.dumps({'questions':sum(len(s['questions']) for s in S),'sections':len(S),'outputs':['Khao-sat-cong-ty-thi-cong.html','Khao-sat-cong-ty-thi-cong.md']},ensure_ascii=False))

