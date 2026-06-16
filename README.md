# Nişan Fotoğraf Yükleme Sitesi (Online Disk Upload Demo)

Bu proje; nişanda çekilen fotoğrafların tarayıcıdan yüklenip aynı ekranda galeride görüntülenmesi için çalışan bir web uygulamasıdır.

> Not (önemli): Kullanıcıların yüklediği fotoğraflar **backend çalıştığı sunucunun diskine** kaydedilir (`./uploads/`). Ücretsiz hosting’lerde (plan/instance değişimi vb.) bu disk kalıcı olmayabilir; o yüzden “kalıcı arşiv” garantisi vermez.

## Çalıştırma (Local)

1) Node.js kurulu olmalı.

2) Proje klasöründe:
```bash
npm install
npm start
```

3) Tarayıcıda aç:
- http://localhost:3000

## Online Deploy (ücretsiz host mantığı)

- Backend’i (Express) ücretsiz bir servise deploy et.
- Frontend zaten `public/` klasöründen backend tarafından statik servis edilir.

Bu repo için gerekli komut:
- `npm install`
- `npm start`

En kritik nokta:
- Fotoğraflar `./uploads/` klasörüne yazılıyor.
- `.gitignore` ile `uploads/` repo’ya gönderilmeyecek şekilde ayarlandı.

## Endpointler
- `POST /api/upload`  
  - Alan adı: `photos` (form-data, multipart)
- `GET /api/photos`  
  - Galeri için fotoğraf listesini döner
- Görseller: `/uploads/<dosya>`

## Yüklenen Dosyalar
Fotoğraflar otomatik olarak bu sunucunun diskinde:
- `./uploads/`
klasörüne kaydedilir.

## Kullanılan Teknolojiler
- Backend: Node.js + Express
- Upload: Multer (disk’e kayıt)
- Frontend: HTML/CSS/JS (fetch ile upload + galeri)
