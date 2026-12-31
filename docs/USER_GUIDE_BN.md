# এক্সপোট্রিমস এন্টারপ্রাইজ ইআরপি (ExpoTrims Enterprise ERP) — বাংলা ব্যবহার নির্দেশিকা

**প্রতিষ্ঠান:** এক্সপোট্রিমস ইন্ডাস্ট্রিজ লিমিটেড | এক্সপোট্রিমস হাউস (`expobd.net`)  
**হেড অফিস:** হাউজ নং ৪৮২ (২য় তলা), রোড ০৩, সেক্টর ১২, উত্তরা, ঢাকা-১২৩০  
**ফ্যাক্টরি:** ৫২/১, পশ্চিম রাজাশন, সাভার, ঢাকা-১৩৪০  
**ভার্সন:** `v1.6.0`

> **প্রিন্টেবল বাংলা PDF সংস্করণ:** ব্রাউজারে `docs/ExpoTrims-ERP-Bangla-Manual.html` ফাইলটি ওপেন করে উপরের **"প্রিন্ট / PDF সেভ করুন"** বাটনে ক্লিক করলেই বাংলা ফন্ট (`Hind Siliguri` / `Noto Sans Bengali`) সহ সুন্দর PDF তৈরি হয়ে যাবে।

## ১. পুরো কাজের ধাপ (এক নজরে)
1. **ফ্যাক্টরি ও বায়িং হাউস (`Factories`, `Buying houses`):** গার্মেন্টস ফ্যাক্টরি ও মার্চেন্ডাইজারের তথ্য যোগ করা।
2. **স্যাম্পল ও ল্যাব-ডিপ (`Samples`, `Lab-Dip & Compliance`):** স্যাম্পল কস্টিং ও ডাইং কালার শেড অ্যাপ্রুভাল।
3. **সেলস অর্ডার (`Orders → New Order`):** এক্সেল-স্টাইল টেবিলে আইটেম, HS কোড, প্রতি আইটেমের আলাদা Style/PO/Job, সাইজ (`S, M, L`) এবং ৪-দশমিক ইউএসডি রেট এন্ট্রি।
4. **প্রসেসিং রাউটিং (`Processing`):** অ্যাপ্রুভড অর্ডার ১-ক্লিকে `From stock`, `Production`, অথবা `Purchase`-এ পাঠানো।
5. **প্রোডাকশন ও শপ-ফ্লোর (`Production orders`, `Shop-floor mode`, `BOM & Consumption`):** ডাই লটের সুতা ইস্যু, QC ভালো/নষ্ট মাল এন্ট্রি এবং BOM শর্টেজ চেক।
6. **স্টোর ও পারচেজ (`Inventory`, `Raw materials`, `Wastage`, `Purchase`, `Suppliers`):** PO তৈরি, GRN রিসিভ, ডাই লট স্টক এবং ওয়েস্টেজ/ঝুট বিক্রি।
7. **ডেলিভারি (`Delivery`):** চালান ও গেট পাস প্রিন্ট, `100×70mm` বারকোড স্টিকার, এবং `Mark received` (রিজেক্ট হলে অটো Wastage-এ যায়)।
8. **কমার্শিয়াল (`PI`, `PI statement`, `LC statement`, `Bills`, `Bank accounts`, `Bond register`):** Consolidated PI, ব্যাক-টু-ব্যাক এলসি, Negotiation Pack, বায়ার বিল, Mushak-6.3, Contra Transfer এবং বন্ড রেজিস্টার।
9. **অ্যাকাউন্টস ও রিপোর্ট (`Receivables`, `Payables`, `Supplier bills`, `Expenses`, `Reports`):** ৩০/৬০/৯০+ AR Aging, GRN থেকে Supplier Bill, ১৬ ক্যাটাগরির মাসিক খরচ, **Conveyance Claim Form** + প্রিন্টেবল ভাউচার, এবং MIS Excel/CSV এক্সপোর্ট।
10. **অ্যাডমিন (`Item catalogue`, `RM catalogue`, `Employees`, `Audit logs`, `Settings`, `Account`):** ২৪টি স্ট্যান্ডার্ড প্রোডাকশন ইউনিট লোড, ৭৯টি পারমিশন কন্ট্রোল ও সম্পূর্ণ অডিট লগ।
