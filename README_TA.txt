ERODE RENTALS – தொடங்குவது எப்படி

இந்த ZIP-ல் மொபைல்-முதல் PWA App prototype உள்ளது. Android Chrome-ல் திறந்து “Add to Home screen” மூலம் நிறுவக்கூடிய வகையில் உருவாக்கப்பட்டுள்ளது.

முக்கியம்:
- இது முழுமையான Play Store APK அல்ல.
- Supabase இணைக்கும்வரை demo வாகனங்கள் மட்டுமே தெரியும்.
- Supabase Project URL + Publishable/anon key-ஐ App-இன் Login/Account பகுதியில் உள்ள Supabase Connection இடத்தில் சேர்க்கலாம்.
- service_role / secret key-ஐ ஒருபோதும் App-ல் சேர்க்க வேண்டாம்.
- Supabase-ல் profiles, vehicles, bookings tables இருக்க வேண்டும்.
- vehicles table-ல் image_url column இருக்க வேண்டும்.
- Storage bucket vehicle-images public read policy இருக்க வேண்டும்.
- Partner vehicle submission மற்றும் booking insert செயல்பட RLS policies சரியாக அமைக்கப்பட வேண்டும்.
- Admin approval workflow-க்கு தனி admin dashboard / secure admin role இன்னும் உருவாக்கப்பட வேண்டும். சாதாரண user-க்கு admin அனுமதி கொடுக்க வேண்டாம்.

இலவசமாக சோதிக்க:
1. ZIP-ஐ unzip செய்.
2. index.html, style.css, app.js, manifest.json, sw.js அனைத்தையும் static hosting-ல் upload செய்.
3. HTTPS URL-ஐ Android Chrome-ல் திற.
4. Browser menu > Add to Home screen.

இந்த prototype-ல் booking என்பது request மட்டுமே; online payment அல்லது உறுதி செய்யப்பட்ட reservation அல்ல.
