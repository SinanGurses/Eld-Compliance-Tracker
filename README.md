# 🚚 ELD & HOS Compliance Tracker
*(Elektronik Kayıt Cihazı ve Hizmet Saatleri Uyumluluk Takip Sistemi)*

[![Python](https://img.shields.io/badge/Python-3.x-blue.svg?style=for-the-badge&logo=python)](https://www.python.org/)
[![Django](https://img.shields.io/badge/Django-Framework-green.svg?style=for-the-badge&logo=django)](https://www.djangoproject.com/)
[![React](https://img.shields.io/badge/React.js-Frontend-blue.svg?style=for-the-badge&logo=react)](https://react.dev/)

A professional full-stack web application designed to monitor, analyze, and optimize heavy-duty truck drivers' **Hours of Service (HOS)** regulations, route tracking, and automated **Driver's Daily Log PDF generation**.  
*(Ağır vasıta şoförlerinin **HOS (Hizmet Saatleri)** regülasyonlarını, rota takibini ve otomatik **Sürücü Günlük Raporu (PDF) oluşturma** süreçlerini yönetmek için tasarlanmış profesyonel bir full-stack web uygulamasıdır.)*

---

## 🌟 Project Overview
*(Proje Özeti)*

The **ELD Compliance Tracker** is built to solve complex logistical challenges by automating regulatory compliance for transport companies. For instance, handling long-haul routes (e.g., **Izmir to Mardin** spanning **694.6 miles** and **12.6 hours** of estimated driving) requires strict adherence to mandatory rest periods, fueling stops, and daily driving limits. The system alerts dispatchers and drivers to violations and outputs official-grade analytical PDF reports.  
*(**ELD Compliance Tracker**, nakliye şirketleri için yasal uyumluluğu otomatize ederek karmaşık lojistik zorlukları çözmek için geliştirilmiştir. Örneğin, **İzmir'den Mardin'e** uzanan uzun mesafeli rotalar (**694.6 mil** ve **12.6 saat** tahmini sürüş) gibi durumlarda zorunlu dinlenme molalarının, yakıt duruşlarının ve günlük sürüş limitlerinin sıkı bir şekilde takip edilmesini gerektirir. Sistem, ihlalleri tespit ederek uyarı verir ve resmi düzeyde analitik PDF raporları üretir.)*

---

## 🏗️ System Architecture & Workflow
*(Sistem Mimarisi ve İşleyiş Şeması)*

```mermaid
graph TD
    Client["React Frontend (Dashboard & Map)"] -->|1. HTTP Request / Route Data| API["Django REST API (Backend)"]
    API -->|2. HOS Rule Engine Calculation| Logic["Compliance & Route Logic"]
    Logic -->|3. Check Limits & Rest Times| DB[(Database / SQLite)]
    Logic -->|4. Generate Official Data| PDF["PDF Report Generator"]
    PDF -->|5. Return Daily Log / Analysis PDF| Client
'''
🚀 Key Features(Temel Özellikler)HOS & ELD Compliance Monitoring:

 Real-time tracking of driver statuses (Off Duty, Sleeper Berth, Driving, On Duty) with automated violation warnings (e.g., Driving Limit Exceeded).

 (HOS ve ELD Uyumluluk Takibi: Otomatik ihlal uyarılarıyla (örn. Sürüş Limiti Aşılıyor!) sürücü durumlarının (Görev Dışı, Yatakhanede Dinlenme, Sürüş, Görevde) gerçek zamanlı takibi.)

Smart Route & Rest Planning: Automatically calculates total distance, estimated driving hours, and schedules mandatory breaks (e.g., 30-minute fueling/rest breaks and 10-hour mandatory rest intervals).

(Akıllı Rota ve Mola Planlaması: Toplam mesafeyi, tahmini sürüş saatlerini otomatik hesaplar ve zorunlu molaları (örn. 30 dakikalık yakıt/mola ve 10 saatlik zorunlu dinlenme süreleri) planlar.)

Automated PDF Report Generation: Exports comprehensive Driver's Daily Logs and Logistics Analysis Reports in professional PDF formats for official record-keeping.

(Otomatik PDF Rapor Oluşturma: Resmi kayıt tutma süreçleri için kapsamlı Sürücü Günlük Raporlarını ve Lojistik Analiz Raporlarını profesyonel PDF formatında dışa aktarır.)

Interactive Mapping: Built-in route visualization displaying pickup and dropoff points across long-distance destinations.

(İnteraktif Haritalama: Uzun mesafe güzergahlarındaki yükleme ve teslimat noktalarını gösteren dahili rota görselleştirmesi.)


🛠️ Technical Stack
(Teknoloji Yığını)

Backend: Python, Django, Django REST Framework (DRF) (Güçlü kural motoru ve veri yönetimi için)

Frontend: React.js, HTML5/CSS3, Interactive UI components (Dinamik kullanıcı paneli ve harita entegrasyonu için)

Database: SQLite / PostgreSQL (Veri saklama ve loglama)

Reporting: ReportLab / Dynamic PDF Generation (Resmi cetelek ve analiz raporlarının PDF çıktısı için)

📂 Project Structure
(Proje Klasör Yapısı)

Eld-Compliance-Tracker/
│
├── api/                  # API endpoints and serialization
├── backend/              # Django core settings (settings.py, urls.py, wsgi.py)
├── frontend/             # React user interface and dashboard components
├── manage.py             # Django management script
└── db.sqlite3            # Local database file

⚙️ Getting Started for Developers
(Geliştiriciler İçin Kurulum Rehberi)

To run this project locally, follow these steps:

(Bu projeyi yerel bilgisayarınızda çalıştırmak için şu adımları izleyin:)

Clone the repository: (Depoyu klonlayın)

Bash
git clone [https://github.com/SinanGurses/Eld-Compliance-Tracker.git](https://github.com/SinanGurses/Eld-Compliance-Tracker.git)
Backend Setup (Django): (Backend Kurulumu)

Bash
cd Eld-Compliance-Tracker
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
Frontend Setup (React): (Frontend Kurulumu)

Bash
cd frontend
npm install
npm run dev  # or npm start

📄 Sample PDF Output Overview
(Örnek PDF Çıktısı Genel Bakışı)

The application generates official logs containing structured event timelines such as:

(Uygulama, aşağıdakiler gibi yapılandırılmış olay zaman çizelgelerini içeren resmi loglar üretir:)
00:00 - 01:00: Loading at origin (e.g., Izmir)
09:00 - 09:30: Fueling & 30-Min Break
12:30 - 22:30: 10-Hour Mandatory Rest

📝 License
(Lisans)

This project is open-source and available under the MIT License.

(Bu proje açık kaynaklıdır ve MIT Lisansı altında sunulmuştur.)
