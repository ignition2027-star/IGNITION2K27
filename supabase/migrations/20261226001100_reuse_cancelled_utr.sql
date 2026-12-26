begin;
-- A cancelled registration no longer blocks its UPI reference, so the student can register again with the same payment.
-- Two active registrations still cannot share one. Restoring the cancelled entry fails while the reference is in use.
drop index if exists public.ignite_unique_payment_ref;
create unique index ignite_unique_payment_ref on public.ignite_entries ((data->>'utr'))
 where data->>'utr' is not null and data->>'status' is distinct from 'Cancelled';
commit;
