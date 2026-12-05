-- Remove legacy duplicate index on public.drill_submissions (retains drill_submissions_class_time_idx).
drop index if exists public.idx_drill_submissions_class_time;
