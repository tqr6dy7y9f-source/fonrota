-- Son başvuru hatırlatmaları için bir kez çalıştırın (Supabase > SQL Editor > New query > Run).
-- Aynı destek için "yeni destek" ve "son başvuruya 7 gün" bildirimlerinin ikisinin de tutulabilmesini sağlar.
alter table notifications add column if not exists tur text not null default 'yeni';
alter table notifications drop constraint if exists notifications_user_id_program_id_key;
create unique index if not exists notifications_kullanici_destek_tur on notifications (user_id, program_id, tur);
