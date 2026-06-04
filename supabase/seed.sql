-- Sample restaurant tables (run after schema.sql)
insert into public.restaurant_tables (table_number, capacity, status) values
  (1, 2, 'available'),
  (2, 2, 'available'),
  (3, 4, 'available'),
  (4, 4, 'available'),
  (5, 6, 'available'),
  (6, 6, 'available'),
  (7, 8, 'available'),
  (8, 2, 'maintenance')
on conflict (table_number) do nothing;
