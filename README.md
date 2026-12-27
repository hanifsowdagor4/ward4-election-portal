# ৪নং ওয়ার্ড নির্বাচনী তথ্যকেন্দ্র — Admin-enabled starter

## অন্তর্ভুক্ত ফাইল
- `index.html`, `style.css`, `app.js`: পাবলিক ওয়েবসাইটের প্রাথমিক পৃষ্ঠা
- `admin.html`, `admin.css`, `admin.js`: Supabase Auth-ভিত্তিক অ্যাডমিন প্যানেল
- `schema.sql`: ডেটাবেজ টেবিল ও Row Level Security নীতিমালা

## বাস্তব সংযোগ স্থাপন (একবার সেটআপ প্রয়োজন)
1. নিজের ইমেইল দিয়ে https://supabase.com/dashboard এ ফ্রি প্রজেক্ট তৈরি করুন।
2. Project Settings > API থেকে Project URL এবং anon/publishable key নিন।
3. SQL Editor-এ `schema.sql` চালান।
4. Authentication > Users থেকে নিজের অ্যাডমিন অ্যাকাউন্ট তৈরি করুন।
5. সেই ইউজারের UUID কপি করে `schema.sql`-এর Bootstrap INSERT অংশে বসিয়ে চালান। প্রথম অ্যাকাউন্টের role `super_admin` হবে।
6. অন্য অ্যাডমিনদের Authentication > Users-এ আমন্ত্রণ/তৈরি করুন। তাদের UUID দিয়ে `editor` role-এ `admin_profiles`-এ যোগ করুন। শুধু Super Admin অ্যাডমিন তালিকা দেখতে/পরিচালনা করতে পারবেন; নতুন অ্যাকাউন্ট তৈরি/আমন্ত্রণ Supabase Dashboard থেকে করতে হবে।
7. `admin.html` খুলে Settings-এ Project URL ও anon/publishable key বসান। এগুলো সংরক্ষণ করে পুনরায় খুলুন।
8. `admin.html` দিয়ে লগইন করুন।

## কী কাজ করে
- ইমেইল/পাসওয়ার্ড Supabase Authentication
- role-based admin panel (super_admin/editor)
- প্রোফাইল, ইশতেহার, প্রতিশ্রুতি, নোটিশ, গ্যালারি ও প্রচারসামগ্রীর কনটেন্ট CRUD
- জনমত পর্যালোচনা ও approve/reject
- কনটেন্ট/মতামত/অ্যাডমিন প্রোফাইল JSON এবং কনটেন্ট CSV export
- voter document registry-তে কেবল Super Admin access policy; এই starter-এ voter roll upload/view চালু নয়

## নিরাপত্তা সীমাবদ্ধতা
- `anon/publishable key` ব্রাউজারে থাকা স্বাভাবিক; নিরাপত্তা RLS policy দিয়ে enforce করতে হবে।
- `service_role` key কখনো browser, HTML, JS বা GitHub-এ দেবেন না।
- এই starter-এ media upload/storage bucket UI, public feedback form backend hookup, audit log, automated scheduled backup ও full voter-data workflow এখনো যোগ হয়নি।
- Supabase Free plan-এর availability/backup/pausing limits পরিবর্তিত হতে পারে; production ব্যবহারের আগে বর্তমান plan limits যাচাই করুন।
- ভোটার তালিকা ব্যক্তিগত তথ্য। আইনগত ভিত্তি ও কর্তৃপক্ষের অনুমোদন ছাড়া আপলোড বা প্রকাশ করবেন না; জনমত/প্রচার কার্যক্রমে ব্যক্তির ভোট-পছন্দ অনুমান বা ব্যবহার করবেন না।
- লাইভ করার আগে security review, rate limiting/spam protection, admin invite flow, account recovery, audit log, storage policies এবং backup/restore drill সম্পন্ন করুন।

## Cloudflare Pages-এ প্রকাশ
GitHub repository-তে ফাইলগুলো upload করে Cloudflare Pages-এ repository connect করুন। Framework preset: None, build command ফাঁকা, output directory `/`।
