-- Geri bildirim spam koruması (Supabase > SQL Editor'de bir kez çalıştırın; tekrar çalıştırmak zararsızdır).
-- 1) Alan uzunluk sınırları  2) Hız sınırı: tüm site için dakikada en fazla 20, aynı destek için 10 dakikada en fazla 5 bildirim
-- 3) 1 yıldan eski bildirimleri silen yardımcı fonksiyon. IP adresi ya da başka kişisel bilgi tutulmaz.
alter table geri_bildirimler drop constraint if exists gb_uzunluk;
alter table geri_bildirimler add constraint gb_uzunluk check (
  char_length(program_id) <= 100 and coalesce(char_length(program_ad), 0) <= 300 and coalesce(char_length(konu), 0) <= 100
  and coalesce(char_length(eposta), 0) <= 200 and coalesce(char_length(sayfa), 0) <= 500) not valid;

create or replace function public.geri_bildirim_hiz_siniri() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from geri_bildirimler where created_at > now() - interval '1 minute') >= 20 then
    raise exception 'Çok fazla bildirim gönderildi, biraz sonra tekrar deneyin.';
  end if;
  if (select count(*) from geri_bildirimler where program_id = new.program_id and created_at > now() - interval '10 minutes') >= 5 then
    raise exception 'Bu destek için çok fazla bildirim gönderildi, biraz sonra tekrar deneyin.';
  end if;
  return new;
end $$;
drop trigger if exists geri_bildirim_hiz on geri_bildirimler;
create trigger geri_bildirim_hiz before insert on geri_bildirimler for each row execute function public.geri_bildirim_hiz_siniri();
create index if not exists geri_bildirimler_zaman on geri_bildirimler (created_at);

-- Saklama süresi: 1 yıldan eski bildirimleri silmek için (elle ya da zamanlanmış görevle):  select public.eski_geri_bildirimleri_sil();
create or replace function public.eski_geri_bildirimleri_sil() returns void language sql security definer set search_path = public as $$
  delete from geri_bildirimler where created_at < now() - interval '1 year';
$$;
revoke all on function public.eski_geri_bildirimleri_sil() from public, anon, authenticated;
