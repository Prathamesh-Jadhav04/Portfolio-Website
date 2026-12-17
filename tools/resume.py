"""Regenerate the single-column PDF from the repository root with ReportLab."""
from pathlib import Path
from PIL import Image, ImageDraw
from reportlab.graphics.barcode import qrencoder
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.lib.colors import HexColor
from reportlab.pdfbase.pdfmetrics import stringWidth

pdf=Canvas(str(Path('public/Prathamesh-Jadhav-Resume.pdf')),pagesize=A4,invariant=True)
pdf.setTitle('Prathamesh Jadhav | Java Backend and Full-Stack Developer')
pdf.setAuthor('Prathamesh Jadhav')
pdf.setSubject('Software development resume')
width,height=A4
left=41
right=width-left
ink='#111226'
secondary='#33374A'
accent='#862553'
github='https://github.com/Prathamesh-Jadhav04'
site='https://prathamesh-jadhav.juicyguild1.chatgpt.site'
def make_qr(suffix, query):
    target=site+'/recruiter'+query
    code=qrencoder.QRCode(None,qrencoder.QRErrorCorrectLevel.M)
    code.addData(target)
    code.make()
    scale=20
    edge=(code.getModuleCount()+8)*scale
    image=Image.new('RGB',(edge,edge),'white')
    draw=ImageDraw.Draw(image)
    for row,cells in enumerate(code.modules):
        for col,on in enumerate(cells):
            if on:
                x,y=(col+4)*scale,(row+4)*scale
                draw.rectangle((x,y,x+scale-1,y+scale-1),fill=ink)
    filename='public/recruiter'+suffix+'.png'
    image.save(filename,optimize=True)
    return filename,target

qr,profile=make_qr('','')
make_qr('-full-stack','?role=full-stack')
edge=78
pdf.drawImage(qr,right-edge+5,height-98,width=edge,height=edge)
pdf.linkURL(profile,(right-edge+5,height-98,right+5,height-20),relative=0,thickness=0)
y=height-48

def text(s,x=left,size=11.25,bold=False,color=ink,url=''):
    font='Helvetica-Bold' if bold else 'Helvetica'
    pdf.setFillColor(HexColor(color))
    pdf.setFont(font,size)
    w=stringWidth(s,font,size)
    assert x+w<=right+1,s
    pdf.drawString(x,y,s)
    if url:
        pdf.linkURL(url,(x,y-3,x+w,y+size),relative=0,thickness=0)
    return x+w

def section(label):
    global y
    y-=17
    end=text(label.upper(),size=11,bold=True,color=accent)
    pdf.setStrokeColor(HexColor('#D7D5E0'))
    pdf.setLineWidth(.65)
    pdf.line(end+11,y+3.5,right,y+3.5)
    y-=21

def line(s,size=11.25,bold=False,color=ink,step=17):
    global y
    text(s,size=size,bold=bold,color=color)
    y-=step

def paragraph(s,bullet=False):
    global y
    inset=11 if bullet else 0
    if bullet: text('-')
    for part in simpleSplit(s,'Helvetica',11.25,right-left-inset):
        text(part,left+inset,color=secondary)
        y-=16

def project(name,repo,stack,*bullets):
    global y
    end=text(name,size=12.5,bold=True,url=github+'/'+repo)
    text('  |  '+stack,end,10.8,color=secondary)
    y-=17
    for bullet in bullets: paragraph(bullet,True)
    y-=10

line('Prathamesh Jadhav',26,True,step=24)
line('Java Backend and Full-Stack Developer',13,True,secondary,19)
email='Prathamesh.jadhav.office@gmail.com'
linkedin='https://www.linkedin.com/in/prathamesh-jadhav04'
end=text('Nashik, India  |  ')
text(email,end,color=accent,url='mailto:'+email)
y-=16
end=text('linkedin.com/in/prathamesh-jadhav04',size=10.5,color=accent,url=linkedin)
end=text('  |  ',end)
end=text('github.com/Prathamesh-Jadhav04',end,size=10.5,color=accent,url=github)
end=text('  |  ',end)
text('Portfolio',end,size=10.5,color=accent,url=site+'/')
y-=17
section('Professional summary')
paragraph('Computer Science and Engineering graduate pursuing Advanced Computing at C-DAC. Built Java services that handle payment timeouts, a distributed search coordinator and web applications with offline storage.')
y-=4
section('Technical skills')
for label,skills in [
    ('Languages','Java, C++, C#, Python, JavaScript, TypeScript, SQL'),
    ('Frameworks','Spring Boot, Flask, React, Next.js, Node.js, Express, ASP.NET Core MVC'),
    ('Data','Relational databases, MongoDB, Supabase, Entity Framework Core'),
    ('Testing and tools','Selenium, TestNG, Git, GitHub Actions, OpenTelemetry')]:
    end=text(label+'  ',bold=True)
    text(skills,end,color=secondary)
    y-=17
y-=4
section('Selected projects')
project('CausalOTel','CausalOTel','Java, Spring Boot, SQL, OpenTelemetry',
        'Built an order service that records checkout progress in SQL across inventory and payment requests.',
        'Checked payment status after timeouts and routed unresolved orders to reconciliation. Tested downstream timeouts and authorization.')
project('NuroSearch','NuroSearch','Python, Flask, HNSW, BM25',
        'Distributed documents across workers by hashing document IDs. Queried workers in parallel and combined their closest matches into one ranked list.',
        'Implemented vector indexing and text search, with tests for distributed queries.')
project('SpendsTrack','SpendsTrack','TypeScript, React, Next.js, Supabase',
        'Built an expense tracker for transactions, recurring payments and savings goals.',
        'Used browser storage for guests and fetched account-specific records in parallel from Supabase for signed-in users.')
project('Minimal Reader','minimal-content-reader','JavaScript, service workers, RSS',
        'Cached essays and the latest news brief for offline reading. Saved reading position, bookmarks and highlights in the browser.',
        'Added tests for RSS parsing and backup validation to the GitHub Actions workflow.')
section('Education')
line('Post Graduate Certificate Programme in Advanced Computing (PGCP-AC)',11,True)
line('C-DAC, MET Nashik  |  August 2026 batch, in progress',color=secondary,step=24)
line('Bachelor of Engineering in Computer Science and Engineering',11,True)
line('College of Engineering and Technology, Akola  |  Graduated in 2026',color=secondary)
print('Bottom margin',y+15)
assert y+15>34
pdf.showPage()
pdf.save()
