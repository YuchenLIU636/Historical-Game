from pathlib import Path
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
import pypdfium2 as pdfium
import pdfplumber

root = Path(__file__).parent
out = root.parent / 'outputs' / 'order-review' / '逾期订单数字员工_决策摘要.pdf'
W,H = A4
L,R = 34,W-34
CW = R-L
navy='#14324B'
navy2='#20455D'
teal='#006F69'
ice='#E9F4F1'
text='#19364B'
gray='#425E6F'
thin='#CFDDE0'
white='#FFFFFF'
faint='#F3F7F8'
gold='#A65115'
for k,f in [('reg','Light'),('bold','Medium')]:
    pdfmetrics.registerFont(TTFont(k, f'/System/Library/Fonts/STHeiti {f}.ttc', subfontIndex=1))

c = Canvas(str(out), pagesize=A4, pageCompression=1)
c.setTitle('逾期订单定时推送｜数字员工决策摘要')
c.setAuthor('供应链业务评审')
c.setSubject('订单范围、推送计划、数据权限及上线前提')
defs=[]
def box(x,y,w,h,color):
    c.setFillColor(HexColor(color))
    c.rect(x,H-y-h,w,h,stroke=0,fill=1)
def rule(y,x=L,x1=R,color=thin,h=.55):
    box(x,y,x1-x,h,color)
def put(x,y,s,sz=10,face='reg',color=text,m=None,right=False):
    f=pdfmetrics.getFont(face)
    if hasattr(f.face,'charToGlyph'):
        missing=set(ch for ch in s if ord(ch) not in f.face.charToGlyph)
        if missing: raise ValueError((missing,face))
    w=pdfmetrics.stringWidth(s,face,sz)
    if right: x-=w
    if m and w>m+.1:
        print('TOO WIDE',round(w,1),'of',m,'at',y,s)
    if x+w>R+.1 or x<L-.1:
        print('OUT',y,x,x+w,s)
    defs.append((x,y,w,s))
    c.setFillColor(HexColor(color))
    c.setFont(face,sz)
    c.drawString(x,H-y,s)
    return x+w
def block(y,n,title,extra=''):
    put(L,y,n,12.7,'Helvetica-Bold',teal)
    put(L+25,y,title,14.2,'bold',navy)
    if extra: put(R,y-.2,extra,9.2,'reg',gray,right=True)

def tagged(y,tag,s,s2=''):
    put(L+8,y,tag,10.4,'bold',teal,m=72)
    put(L+87,y,s,10,'reg',text,m=CW-90)
    if s2: put(L+87,y+15,s2,10,'reg',text,m=CW-90)

# Header and opening recommendation.
box(0,0,W,106,navy)
box(L,20,24,2.5,'#63D7BE')
put(L+31,24,'供应链管理',9,'bold','#ADE0D9')
put(R,24,'数字员工   /   决策摘要',9.5,'bold','#C4E5E1',right=True)
put(L,55,'逾期订单定时推送',24,'bold',white)
put(L,77,'销售、采购、预测、委外、生产各建一张宽表，另用交期明细逐批核验。',10.7,'reg','#F0F7F8')
put(L,93,'按组织和责任人生成清单，每位收件人只看履职所需的字段。',10.7,'reg','#F0F7F8')

block(135,'01','请确认的三项安排')
rule(145)
tagged(163,'超期口径','建议从业务日期起算，一年、半年、一个月分别按超过 365、180、30 个自然日判断。')
rule(174)
tagged(192,'提醒对象','建议销售订单未回复时提醒计划员，采购订单未回复时提醒采购员。采购逾期是否抄送采购员？')
rule(203)
tagged(221,'价格权限','仅授权采购人员可看价格。计划人员及上级、群聊均不显示单价、金额及可反推价格的字段。','营管如需查看本人负责订单的超期金额，须另行审批。')
rule(247)

block(276,'02','推送与处理安排','建议在执行日 09:00 处理，指定日期遇节假日不自动顺延')
cols=[L,L+106,L+345,R]
box(L,287,CW,24,navy2)
for i,s in enumerate(['执行时间','筛选条件与处理动作','接收对象']):
    put(cols[i]+8,303,s,10,'bold',white,m=cols[i+1]-cols[i]-14)
entries=[
  [['每月 3 日'],['销售、采购订单超过一年仍未关闭。','余额为零的未关闭行也列入，标记“待关”。'],['销售订单发给对应营管。','采购订单按料号发给对应采购员。']],
  [['每日'],['销售、采购订单超过 7 天未回复交期。'],['销售责任计划员、采购员分别跟进。']],
  [['每日'],['销售、采购订单仅按预计交付日期判定。','日期早于当天且仍有未履约量才提醒。'],['责任计划员、其上级及计划群。']],
  [['每日'],['电子科技账套预测行占用完毕后，','按授权关闭并回读状态。'],['系统执行，失败转人工核查。']],
  [['1 月 5 日、4 月 5 日','7 月 5 日、10 月 8 日'],['电子科技账套预测行超过半年仍未关闭，','列入清理清单。'],['全体计划员确认是否保留。']],
  [['每月首个工作日'],['委外、生产订单超过一个月仍未结，','分别汇总清单。'],['对应创建人和计划部门负责人。']]
]
top=311
for idx,entry in enumerate(entries):
    h=[36,26,36,36,37,36][idx]
    if idx%2==0: box(L,top,CW,h,faint)
    for k,cell in enumerate(entry):
        sz=9.5 if k==0 else 9.65
        base=top+h/2+sz*.34-(len(cell)-1)*6.45
        for j,s in enumerate(cell):
            put(cols[k]+8,base+12.9*j,s,sz,'bold' if not k else 'reg',navy if not k else text,m=cols[k+1]-cols[k]-13)
    top+=h
    rule(top)
for x in cols[1:3]: box(x,311,.5,top-311,thin)
box(L,top+7,CW,54,ice)
box(L,top+7,2.5,54,teal)
put(L+10,top+22,'交期回复取自供应链 BI《采购订单到货及时率表》',9.75,'bold',teal)
put(L+10,top+37,'在途、预计交付日期、携客云交付日期、发货备注、计划更新需求时间、请购生单备注，任一项有值即已回复。',9.25,'reg',text,m=CW-18)
put(L+10,top+51,'业务日起超过 7 天且六项全空才提醒。未匹配到 BI 记录时，先核查数据，不判为未回复。',9.25,'reg',text,m=CW-18)

block(609,'03','上线前必须补齐的数据','以下统计来自本次采购模板和预测订单样本')
rule(619)
for x,value,desc,detail in [
    (L,'14,623','组“外包合同号＋料号”重复','涉及 37,477 条采购明细，不能按这两列直接关联。'),
    (L+275,'747','组“预测单号＋料号”重复','涉及 2,354 条预测明细，关行时须按唯一行标识核对。'),
]:
    edge=put(x,645,value,18.5,'Helvetica-Bold',gold)
    put(edge+7,644,desc,10,'bold',navy)
    put(x,663,detail,9.3,'reg',gray,m=250)
box(L+263,628,.7,37,thin)
rule(675)
tagged(694,'订单与交期','补齐销售、采购行标识及交期明细，建立销售行、采购行与交付批次的供需对应关系。')
rule(705)
tagged(723,'责任人对照','秦秀提供销售客户、采购订单对应的计划员清单。另补料号对应采购员及营管、上级、群组。')
rule(734)
tagged(752,'供需与占用','核实外协采购单发量明细表的“欠单数”如何关联及正负含义，再据此展示供需余量。','补预测实际占用量、关行接口及授权。已发货量不得替代占用量。')
rule(787,color=navy2,h=.8)
put(L,807,'订单管理    /    业务与数据评审',8.85,'bold',gray)
put(R,807,'01   /   01',9,'Helvetica-Bold',gray,right=True)
c.showPage()
c.save()
doc=pdfium.PdfDocument(str(out))
assert len(doc)==1
doc[0].render(scale=1.75).to_pil().save(root/'decision-preview.png')
with pdfplumber.open(str(out)) as pdf:
    p=pdf.pages[0]
    alltext=p.extract_text()
    assert all(k in alltext for k in ['超期口径','秦秀','预计交付日期','计划更新需求时间','747','14,623','首个工作日'])
    print(len(alltext),len(p.chars),len(pdf.pages))
    assert min(ch['x0'] for ch in p.chars)>31 and max(ch['x1'] for ch in p.chars)<W-31
print(out,out.stat().st_size)
