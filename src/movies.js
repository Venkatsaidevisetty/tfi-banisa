// Each row: title | year | English Wikipedia page | cast ids | other spellings
// Films released from 2001 on, most popular first (by IMDb votes). Cast ids come from the Cast section
// of the named Wikipedia page (December 2026) and were compared with IMDb and Wikidata.
// People who only narrate, or appear only in photos, archive footage or deleted scenes, are left out.
const text = `
RRR|2022|RRR|ntr charan shriya samuthirakani|Roudram Ranam Rudhiram
Baahubali: The Beginning|2015|Baahubali:_The_Beginning|prabhas rana anushka tam tanikella ramya nassar sathyaraj|Baahubali;Bahubali;Baahubali 1;Bahubali 1;Bahu Bali The Beginning
Baahubali 2: The Conclusion|2017|Baahubali_2:_The_Conclusion|prabhas rana anushka tam ramya nassar sathyaraj subbaraju|Baahubali 2;Bahubali 2;Baahubali II: The Conclusion;Bahu Bali 2 The Conclusion
Pushpa: The Rise|2021|Pushpa:_The_Rise|bunny sam rashmika sunil raoramesh ajay|Pushpa;Pushpa 1
Sita Ramam|2022|Sita_Ramam|rashmika prakash sunil muralis vk|
Salaar: Part 1 – Ceasefire|2023|Salaar:_Part_1_–_Ceasefire|prabhas shruti jagapathi|Salaar 1;Part 1 Ceasefire
Kalki 2898 AD|2024|Kalki_2898_AD|prabhas vd keerthy brahmi rajendra|Kalki;Kalki 2898
Pushpa 2: The Rule|2024|Pushpa_2:_The_Rule|bunny rashmika sreeleela sunil jagapathi raoramesh ajay|Pushpa 2;Pushpa: The Rule - Part 2
Liger|2022|Liger_(film)|vd ali ramya|
1: Nenokkadine|2014|1:_Nenokkadine|mahesh nassar posani sayaji sreddy|One Nenokkadine
Major|2022|Major_(film)|prakash muralis|
Radhe Shyam|2022|Radhe_Shyam|prabhas pooja jagapathi muralis sathyaraj|
Rangasthalam|2018|Rangasthalam|charan sam pooja prakash jagapathi naresh|Rangasathalam
Thalaivii|2021|Thalaivii|nassar samuthirakani|Thalaivi
Eega|2012|Eega|nani sam sreddy|
Jersey|2019|Jersey_(2019_film)|nani raoramesh sathyaraj|
Hanu-Man|2024|Hanu-Man|ravi vk samuthirakani|Jai Hanuman
Game Changer|2025|Game_Changer_(film)|charan brahmi sunil vk srikanth raghubabu naresh samuthirakani|
Magadheera|2009|Magadheera|charan kajal brahmi sunil raoramesh srihari|Maghadheera;Magadhira;Magdheera
Hi Nanna|2023|Hi_Nanna|nani shruti nassar|
Saaho|2019|Saaho|prabhas tanikella muralis vk|Saho
Ala Vaikunthapurramuloo|2020|Ala_Vaikunthapurramuloo|bunny pooja brahmi tanikella sunil muralis vk ajay rajendra samuthirakani|AVPL;Ala Vaikuntapuramulo;Ala Vaikunthapurramlo;Ala Vaikuntapuramlo;Ala Vaikunthapurramloo;Ala Vaikunthapuramlo;Ala Vaikunthapuramulo
Sivaji: The Boss|2007|Sivaji:_The_Boss|nayan shriya|
Devara: Part 1|2024|Devara:_Part_1|ntr prakash muralis srikanth ajay|
Bharat Ane Nenu|2018|Bharat_Ane_Nenu|mahesh prakash raoramesh posani ajay|Bharath Ane Nenu
Nanban|2012|Nanban_(2012_film)|ileana sathyaraj|
Geetha Govindam|2018|Geetha_Govindam|vd rashmika nithya vk subbaraju nagababu|Geeta Govindam
Shyam Singha Roy|2021|Shyam_Singha_Roy|nani saipallavi muralis|Shyam Singa Roy
Pokiri|2006|Pokiri|mahesh ileana brahmi prakash ali venumadhav nassar sayaji ajay subbaraju|
Mahanati|2018|Mahanati|vd chay sam keerthy prakash tanikella mohanbabu rajendra naresh|
Athadu|2005|Athadu|mahesh trisha brahmi prakash kota tanikella sunil msn nassar sonu posani sayaji ajay|
Dookudu|2011|Dookudu|mahesh sam brahmi prakash kota tanikella msn nassar sonu vk sayaji ajay subbaraju sreddy nagababu pragathi|
Race Gurram|2014|Race_Gurram|bunny shruti brahmi prakash kota tanikella ali msn posani sayaji raghubabu mukesh jpr sreddy pragathi|
Srimanthudu|2015|Srimanthudu|mahesh shruti ali jagapathi vk subbaraju mukesh rajendra|Srimantudu;Shrimanthudu;Shrimantudu
Manam|2014|Manam_(film)|nag chay sam shriya brahmi ali msn posani jpr sreddy|
Goodachari|2018|Goodachari|prakash jagapathi vk|Gudachari
Vakeel Saab|2021|Vakeel_Saab|pk shruti prakash sayaji mukesh|
Businessman|2012|Businessman_(film)|mahesh kajal prakash nassar sayaji subbaraju|The Business Man
Spyder|2017|Spyder_(film)|mahesh rakul sayaji|
Yashoda|2022|Yashoda_(film)|sam raoramesh muralis|
The RajaSaab|2026|The_RajaSaab|prabhas muralis samuthirakani|The Raja Sab;RajaSaab
Nannaku Prematho|2016|Nannaku_Prematho|ntr rakul jagapathi vk rajendra|Nannaku Premato;Nanakku Prematho
Sarkaru Vaari Paata|2022|Sarkaru_Vaari_Paata|mahesh keerthy tanikella posani vk ajay subbaraju nagababu samuthirakani|
Dear Comrade|2019|Dear_Comrade|vd rashmika|
Okkadu|2003|Okkadu|mahesh brahmi prakash msn ajay mukesh|
Maharshi|2019|Maharshi_(2019_film)|mahesh pooja prakash kota tanikella jagapathi nassar raoramesh posani jayasudha vk mukesh sreddy|Maharishi
Khaleja|2010|Khaleja|mahesh anushka brahmi prakash kota tanikella ali sunil raoramesh subbaraju raghubabu|Mahesh Khaleja;Kaleja
Bommarillu|2006|Bommarillu|genelia brahmi prakash kota tanikella sunil jayasudha|Bomarilu;Bommarilu;Bomarillu
Bro|2023|Bro_(2023_film)|pk brahmi tanikella vk subbaraju sreddy samuthirakani|
Mirai|2025|Mirai_(2025_film)|rana shriya jagapathi|
Aravinda Sametha Veera Raghava|2018|Aravinda_Sametha_Veera_Raghava|ntr pooja sunil jagapathi raoramesh naresh sreddy nagababu|Aravinda Sametha;Aravindan Samantha Veera Raghava;Aravindan Sametha Veera Raghava
Attarintiki Daredi|2013|Attarintiki_Daredi|pk sam brahmi kota ali msn raoramesh posani raghubabu mukesh sreddy pragathi|Atharintiki Daredi;Attharintiki Daaretu;Attharintiki Daaredhi;Atharintiki Daaredi;Attarintiki Daredi awards;Attarintiki Daredhi
The Girlfriend|2025|The_Girlfriend_(2025_film)|rashmika raoramesh|Girlfriend
Sarileru Neekevvaru|2020|Sarileru_Neekevvaru|mahesh tam rashmika prakash tanikella raoramesh muralis posani vk ajay subbaraju raghubabu rajendra jpr|
V|2020|V_(2020_film)|nani tanikella sunil vk raghubabu naresh|
Yevadu|2014|Yevadu|charan bunny kajal shruti brahmi kota muralis jayasudha vk ajay subbaraju|Evadu
Peddi|2026|Peddi|charan shruti jagapathi raoramesh raghubabu|
Vedam|2010|Vedam_(film)|bunny anushka brahmi posani raghubabu|
Janatha Garage|2016|Janatha_Garage|ntr sam kajal nithya raoramesh vk ajay raghubabu|Janata Garage;Janta Garage
Naa Peru Surya|2018|Naa_Peru_Surya|bunny raoramesh posani vk|
Sye Raa Narasimha Reddy|2019|Sye_Raa_Narasimha_Reddy|chiru anushka tam nayan tanikella jagapathi nassar raghubabu mukesh|Syeraa;Saira Narasimha Reddy;Narasimha Reddy
Arya|2004|Arya_(2004_film)|bunny sunil venumadhav subbaraju|Aarya
Sarrainodu|2016|Sarrainodu|bunny rakul brahmi srikanth jpr|Sarainodu
Dhruva|2016|Dhruva_(2016_film)|charan rakul brahmi nassar posani sayaji mukesh|
Jathi Ratnalu|2020|Jathi_Ratnalu|vd keerthy brahmi tanikella muralis vk naresh|Jaathi Ratnalu
Temper|2015|Temper_(film)|ntr kajal prakash kota tanikella ali raoramesh posani vk subbaraju raghubabu jpr|
Kushi (2023)|2023|Kushi_(2023_film)|vd sam brahmi ali muralis vk|
Arya 2|2009|Arya_2|bunny kajal brahmi venumadhav sayaji ajay mukesh sreddy|Aarya 2
Hari Hara Veera Mallu|2025|Hari_Hara_Veera_Mallu|pk kota tanikella sunil nassar muralis vk sathyaraj subbaraju raghubabu|
Seethamma Vakitlo Sirimalle Chettu|2013|Seethamma_Vakitlo_Sirimalle_Chettu|venky mahesh sam prakash kota tanikella venumadhav raoramesh jayasudha sreddy|SVSC;Seethamma Vaakitlo Sirimalle Chettu
S/O Satyamurthy|2015|S/O_Satyamurthy|bunny sam nithya brahmi prakash kota tanikella ali msn raoramesh vk rajendra|Son of Satyamurthy;Satyamurthy
Waltair Veerayya|2023|Waltair_Veerayya|chiru ravi shruti prakash nassar vk sathyaraj subbaraju raghubabu rajendra sreddy|Valtheru Veerayya
DJ: Duvvada Jagannadham|2017|DJ:_Duvvada_Jagannadham|bunny pooja tanikella raoramesh muralis posani vk subbaraju|Duvvada Jagannatham;Duvvada Jagannadham
Gabbar Singh|2012|Gabbar_Singh_(film)|pk shruti brahmi kota tanikella ali raoramesh ajay jpr|
Julayi|2012|Julayi|bunny ileana brahmi kota tanikella ali msn raoramesh sonu posani vk raghubabu rajendra pragathi|Julai
Deiva Thirumagal|2011|Deiva_Thirumagal|anushka nassar|
Mirchi|2013|Mirchi_(film)|prabhas anushka brahmi sathyaraj ajay subbaraju raghubabu sreddy|
Jai Lava Kusa|2017|Jai_Lava_Kusa|ntr tam nassar posani jpr|
Oopiri|2016|Oopiri|nag anushka tam shriya prakash tanikella ali jayasudha|
Jalsa|2008|Jalsa_(2008_film)|pk ileana brahmi prakash tanikella ali sunil mukesh|
Karthikeya|2014|Karthikeya_(film)|tanikella raoramesh|
Chatrapathi|2005|Chatrapathi_(2005_film)|prabhas shriya kota venumadhav ajay jpr sreddy|Chathrapathi;Chhatrapati
Odela 2|2025|Odela_2|tam muralis|
Fidaa|2017|Fidaa|varun saipallavi|Fida;Fidha
Nuvvu Naaku Nachav|2001|Nuvvu_Naaku_Nachav|venky brahmi prakash tanikella sunil msn|Nuvvu Naku Nachav
Veera Simha Reddy|2023|Veera_Simha_Reddy|balayya shruti brahmi ali muralis raghubabu|
Kick|2009|Kick_(2009_film)|ravi ileana brahmi kota ali venumadhav raoramesh sayaji raghubabu jpr|
Kushi (2001)|2001|Kushi_(2001_film)|pk ali nassar ajay|Khushi
Awe|2018|Awe_(film)|ravi nani kajal nithya muralis pragathi|
Ranga Maarthaanda|2023|Ranga_Maarthaanda|brahmi prakash ramya|Rangamarthanda
Majili|2019|Majili|chay sam raoramesh posani subbaraju|
Leader|2010|Leader_(2010_film)|rana kota tanikella raoramesh subbaraju|
Nagabandham: The Secret Treasure|2026|Nagabandham:_The_Secret_Treasure|jagapathi muralis|
Drushyam|2014|Drushyam|venky naresh|
Bheeshma|2020|Bheeshma_(2020_film)|nithiin rashmika vk ajay raghubabu naresh|Bhishma
Bhagavanth Kesari|2023|Bhagavanth_Kesari|balayya kajal sreeleela subbaraju raghubabu|Bhagwant Kesari
Nani's Gang Leader|2019|Nani's_Gang_Leader|nani vk|Gang Leader
Acharya|2022|Acharya_(2022_film)|chiru charan pooja tanikella nassar sonu vk ajay raghubabu|
Vikramarkudu|2006|Vikramarkudu|ravi anushka brahmi prakash ajay raghubabu jpr|
Yamadonga|2007|Yamadonga|ntr brahmi ali msn raghubabu mohanbabu naresh jpr|
Mr. Bachchan|2024|Mr._Bachchan|ravi tanikella jagapathi|Mister Bachchan
Baadshah|2013|Baadshah_(2013_film)|ntr kajal brahmi tanikella msn nassar vk sayaji ajay mukesh jpr nagababu pragathi|Badshah
Brindavanam|2010|Brindavanam_(2010_film)|ntr sam kajal brahmi prakash kota tanikella venumadhav ajay raghubabu mukesh srihari pragathi|Brindaavanam
Mr. Perfect|2011|Mr._Perfect_(film)|prabhas kajal brahmi prakash nassar sayaji raghubabu pragathi|Mister Perfect
Anando Brahma|2017|Anando_Brahma|tanikella posani vk sreddy|
Gopala Gopala|2015|Gopala_Gopala_(2015_film)|venky pk shriya brahmi ali muralis posani vk raghubabu|
Rakthacharithram|2010|Rakthacharithram|kota tanikella pragathi|Raktha Charithra;Ratha Charitram;Rakht Charitra;Rakt Charitra;Rakta Charitra I;Rakta Charitra
Eagle|2024|Eagle_(2024_film)|ravi sreddy|
Bhale Bhale Magadivoy|2015|Bhale_Bhale_Magadivoy|nani muralis vk ajay naresh sreddy|Bale Bale Magadivoy;Bhale bhale mogadivoy
Miss Shetty Mr Polishetty|2023|Miss_Shetty_Mr_Polishetty|anushka nassar muralis jayasudha|
Darling (2010)|2010|Darling_(2010_film)|prabhas kajal kota msn mukesh sreddy|
Aagadu|2014|Aagadu|mahesh tam shruti brahmi tanikella msn nassar raoramesh sonu posani vk ajay raghubabu rajendra|
Manmadhudu|2002|Manmadhudu|nag brahmi tanikella sunil jpr|
Murari|2001|Murari_(2001_film)|mahesh prakash msn raghubabu nagababu|
Guntur Kaaram|2024|Guntur_Kaaram|mahesh sreeleela prakash sunil jagapathi ramya raoramesh muralis vk ajay raghubabu|Guntur Karam
Bheemla Nayak|2022|Bheemla_Nayak|pk rana nithya brahmi tanikella sunil raoramesh muralis raghubabu samuthirakani|Bhimla Nayak
Godfather|2022|Godfather_(2022_film)|chiru nayan sunil muralis sayaji pragathi samuthirakani|
Akhanda|2021|Akhanda|balayya jagapathi srikanth subbaraju|
Bangarraju|2022|Bangarraju|nag chay ramya raoramesh vk nagababu|
King|2008|King_(2008_film)|nag anushka trisha genelia brahmi sunil msn venumadhav sayaji ajay srihari jpr sreddy|
Krack|2021|Krack_(film)|ravi shruti ali muralis posani raghubabu samuthirakani|Crack
Dhamaka|2022|Dhamaka_(2022_film)|ravi sreeleela brahmi tanikella ali raoramesh raghubabu|
Dasara|2023|Dasara_(film)|nani keerthy raghubabu samuthirakani|
Thandel|2025|Thandel|chay saipallavi|
Tiger Nageswara Rao|2023|Tiger_Nageswara_Rao|ravi nassar muralis|
Love Story|2021|Love_Story_(2021_film)|chay saipallavi|
Dhee|2007|Dhee_(film)|genelia brahmi tanikella sunil ajay srihari jpr sreddy|
Vinaya Vidheya Rama|2019|Vinaya_Vidheya_Rama|charan mukesh|
Tuck Jagadish|2021|Tuck_Jagadish|nani jagapathi nassar raoramesh raghubabu naresh|
Ninnu Kori|2017|Ninnu_Kori|nani tanikella muralis|
A Aa|2016|A_Aa|nithiin sam raoramesh posani ajay raghubabu naresh sreddy|Aa Aa
Orange|2010|Orange_(2010_film)|charan genelia brahmi prakash vk mukesh nagababu|
Chalo|2018|Chalo|rashmika posani vk raghubabu naresh pragathi|
Khaidi No. 150|2017|Khaidi_No._150|chiru charan kajal brahmi ali nassar posani raghubabu jpr nagababu|Khaidi 150;Khaidi Number 150;Kaidi No. 150;Qaidi No. 150
Panjaa|2011|Panjaa|pk brahmi tanikella ali subbaraju|Panja
Aa Naluguru|2004|Aa_Naluguru|kota raghubabu rajendra|
Malliswari|2004|Malliswari_(2004_film)|venky brahmi kota tanikella sunil msn naresh|Malleeshwari
Happy|2006|Happy_(2006_film)|bunny genelia brahmi tanikella msn venumadhav|
Nuvvostanante Nenoddantana|2005|Nuvvostanante_Nenoddantana|trisha prakash tanikella sunil ajay raghubabu srihari jpr|NVNO;Nuvvostanante Nenodantana
Sankranthiki Vasthunam|2025|Sankranthiki_Vasthunam|venky naresh sreddy|
Oosaravelli|2011|Oosaravelli|ntr tam prakash tanikella msn venumadhav muralis sayaji ajay raghubabu jpr|Ooservelli
Iddarammayilatho|2013|Iddarammayilatho|bunny brahmi tanikella ali nassar raoramesh subbaraju sreddy pragathi|
Tholi Prema|2018|Tholi_Prema_(2018_film)|varun naresh|Toli Prema
Mana Shankara Vara Prasad Garu|2026|Mana_Shankara_Vara_Prasad_Garu|chiru venky nayan raghubabu sreddy|
Raakaasa|2026|Raakaasa|tanikella posani vk|
Arundhati|2009|Arundhati_(2009_film)|anushka sonu sayaji|
Most Eligible Bachelor|2021|Most_Eligible_Bachelor|pooja muralis posani vk ajay pragathi|
Naayak|2013|Naayak|charan kajal brahmi kota tanikella msn venumadhav posani raghubabu jpr|Nayak
Parugu|2008|Parugu|bunny prakash ali sunil jayasudha subbaraju jpr sreddy|
Simhadri|2003|Simhadri_(2003_film)|ntr brahmi kota venumadhav ramya nassar ajay mukesh sreddy|
Brahmotsavam|2016|Brahmotsavam_(film)|mahesh sam kajal brahmi prakash tanikella nassar raoramesh posani jayasudha vk sathyaraj sayaji raghubabu mukesh naresh jpr|
Hello|2017|Hello_(2017_film)|jagapathi ramya posani vk ajay|
Purushothamudu|2024|Purushothamudu|brahmi prakash ramya muralis|
Pilla Zamindar|2011|Pilla_Zamindar|nani msn raoramesh vk|
Agnyaathavaasi|2018|Agnyaathavaasi|venky pk keerthy kota tanikella raoramesh muralis vk ajay raghubabu sreddy|Agnathavasi;Agnyathavasi;Agnyatavasi;Agnyatvasi;Agyatavasi;Agyathavasi;Agyatvasi;Agyaathavaasi;Agyathavaasi;Agyaathvaasi;Agyaatvaasi;Agyaatvasi
Middle Class Abbayi|2017|Middle_Class_Abbayi|nani saipallavi posani vk naresh|MCA
Yatra|2019|Yatra_(2019_film)|jagapathi nassar raoramesh posani|
Hello Guru Prema Kosame|2018|Hello_Guru_Prema_Kosame|ram prakash posani sayaji raghubabu|
Aadavallu Meeku Johaarlu|2022|Aadavallu_Meeku_Johaarlu_(2022_film)|rashmika brahmi vk|Aadavallu Meeku Joharlu
Rudhramadevi|2015|Rudhramadevi_(film)|bunny rana anushka nithya prakash venumadhav vk ajay jpr|Rudramadevi;Rani Rudrama Devi
Gamyam|2008|Gamyam|brahmi msn raoramesh|
Rebel|2012|Rebel_(2012_film)|prabhas tam brahmi ali msn mukesh|
Maryada Ramanna|2010|Maryada_Ramanna|ravi sunil raoramesh|Maryade Ramanna
Doosukeltha|2013|Doosukeltha|brahmi kota ali raoramesh posani vk raghubabu|
F2: Fun and Frustration|2019|F2:_Fun_and_Frustration|venky varun tam prakash nassar vk subbaraju raghubabu rajendra sreddy pragathi|F2
Zebra|2024|Zebra_(film)|sunil sathyaraj|
Yevade Subramanyam|2015|Yevade_Subramanyam|nani vd nassar|Evade Subramanyam
Ye Maaya Chesave|2010|Ye_Maaya_Chesave|chay sam trisha|Ye Maaya Chesaave;Yem Maya Chesavo
Billa|2009|Billa_(2009_film)|prabhas anushka ali jayasudha subbaraju|
Oh! Baby|2019|Oh!_Baby_(2019_film)|chay sam jagapathi raoramesh rajendra pragathi|
Nenu Local|2017|Nenu_Local|nani keerthy raoramesh posani vk raghubabu|
Nari Nari Naduma Murari|2026|Nari_Nari_Naduma_Murari_(2026_film)|sunil vk raghubabu naresh|
Adhurs|2010|Adhurs|ntr nayan brahmi tanikella msn nassar sayaji raghubabu|Adurs
Bhaagamathie|2018|Bhaagamathie|anushka muralis|
100% Love|2011|100%_Love_(2011_film)|chay tam msn naresh|100 Percent Love;Hundred Percent Love
Prasthanam|2010|Prasthanam|vk jpr|
Miss India|2020|Miss_India_(2020_film)|keerthy jagapathi rajendra naresh|
Kanche|2015|Kanche|varun posani|
Kaadan|2021|Kaadan|rana raghubabu|
Sreekaram|2021|Sreekaram|brahmi raoramesh muralis naresh|
Rakthacharithram 2|2010|Rakthacharithram_2|kota tanikella pragathi|Rakht Charitra 2;Rakt Charitra 2;Rakta Charitra II;Rakta Charitra 2
Indra|2002|Indra_(2002_film)|chiru brahmi prakash tanikella sunil msn mukesh|
Skanda|2023|Skanda_(film)|ram sreeleela srikanth|Skhanda
Maruthi Nagar Subramanyam|2024|Maruthi_Nagar_Subramanyam|raoramesh ajay|
Racha|2012|Racha_(film)|charan tam brahmi kota ali msn venumadhav nassar vk mukesh jpr sreddy pragathi|Rachaa;Rachcha
Tagore|2003|Tagore_(film)|chiru shriya prakash kota sunil msn venumadhav sayaji|Tagur
Cameraman Gangatho Rambabu|2012|Cameraman_Gangatho_Rambabu|pk tam brahmi prakash kota tanikella ali msn nassar|
ISmart Shankar|2019|ISmart_Shankar|ram sayaji|
Virata Parvam|2022|Virata_Parvam|rana saipallavi|Viraata Parvam
Govindudu Andarivadele|2014|Govindudu_Andarivadele|charan kajal brahmi prakash kota msn raoramesh posani jayasudha vk srikanth raghubabu pragathi|
Ala Modalaindi|2011|Ala_Modalaindi|nani nithya pragathi|
18 Pages|2022|18_Pages|posani ajay raghubabu|
Krishna Gaadi Veera Prema Gaadha|2016|Krishna_Gaadi_Veera_Prema_Gaadha|nani muralis|Krishna Gadi Veera Prema Gaadha
Badrinath|2011|Badrinath_(film)|bunny tam brahmi prakash tanikella msn venumadhav raoramesh sayaji raghubabu pragathi|Badhrinaadh
Gentleman|2016|Gentleman_(2016_film)|nani tanikella vk pragathi|Nani Gentleman
Single|2025|Single_(film)|vk rajendra|
Sardaar Gabbar Singh|2016|Sardaar_Gabbar_Singh|pk kajal brahmi tanikella ali raoramesh posani raghubabu mukesh|
Devadas|2018|Devadas_(2018_film)|nag nani rashmika raoramesh muralis vk naresh|
Bruce Lee: The Fighter|2015|Bruce_Lee:_The_Fighter|chiru charan rakul brahmi tanikella ali raoramesh posani vk sayaji mukesh jpr nagababu|Bruce Lee Fighter
Katamarayudu|2017|Katamarayudu|pk shruti ali nassar raoramesh ajay|
Sye|2004|Sye_(2004_film)|nithiin genelia tanikella venumadhav nassar ajay|
Legend|2014|Legend_(2014_film)|balayya brahmi jagapathi raoramesh ajay jpr|
Nenu Sailaja|2016|Nenu_Sailaja|ram keerthy sathyaraj naresh pragathi|Nenu Shailaja
Chitralahari|2019|Chitralahari_(film)|sunil raoramesh posani vk|
Chirutha|2007|Chirutha|charan brahmi prakash tanikella ali msn venumadhav sayaji raghubabu sreddy pragathi|Chiruta
Bujjigadu|2008|Bujjigadu|prabhas trisha kota ali sunil msn ajay subbaraju mohanbabu jpr pragathi|Bujjigaadu
Varsham|2004|Varsham_(2004_film)|prabhas gopi trisha brahmi prakash sunil msn venumadhav ramya sayaji ajay raghubabu mukesh jpr|
Desamuduru|2007|Desamuduru|bunny ali venumadhav ajay subbaraju raghubabu sreddy|Desha Muduru
Gautamiputra Satakarni|2017|Gautamiputra_Satakarni_(film)|balayya shriya tanikella|
F3|2022|F3_(film)|venky varun tam pooja tanikella ali sunil muralis vk raghubabu rajendra sreddy pragathi|
Bhartha Mahasayulaku Wignyapthi|2026|Bhartha_Mahasayulaku_Wignyapthi|ravi sunil vk|
Mr. King|2023|Mr._King|tanikella sunil muralis vk|
Andhra King Taluka|2025|Andhra_King_Taluka|ram raoramesh muralis posani raghubabu|
Janaka Aithe Ganaka|2024|Janaka_Aithe_Ganaka|muralis vk rajendra|
Ramayya Vasthavayya|2013|Ramayya_Vasthavayya|ntr sam shruti kota tanikella raoramesh ajay mukesh pragathi|Ramaiya Vastavaiya
Malli Pelli|2023|Malli_Pelli_(2023_film)|jayasudha naresh|
Dammu|2012|Dammu|ntr trisha brahmi kota tanikella ali nassar|Dhammu;Damu;Dhamu
Ishq|2012|Ishq_(2012_film)|nithiin nithya ali ajay sreddy|
Gaddalakonda Ganesh|2019|Gaddalakonda_Ganesh|nithiin varun pooja brahmi tanikella raoramesh subbaraju raghubabu|Gaddalakonda
Extra Ordinary Man|2023|Extra_Ordinary_Man|nithiin sreeleela brahmi nassar raoramesh ajay|
Athidhi|2007|Athidhi|mahesh brahmi kota sunil venumadhav nassar muralis ajay subbaraju pragathi|Athidi;Atidhi;Atidi
Student No: 1|2001|Student_No:_1|ntr brahmi kota tanikella ali msn ajay|
Mass|2004|Mass_(2004_film)|nag prakash sunil venumadhav|
Rabhasa|2014|Rabhasa|ntr sam brahmi tanikella ali nassar raoramesh posani jayasudha sayaji ajay raghubabu jpr sreddy pragathi|
Shankar Dada M.B.B.S.|2004|Shankar_Dada_M.B.B.S.|chiru pk ali msn venumadhav srikanth|Shankar Dada
Ekkadiki Pothavu Chinnavada|2016|Ekkadiki_Pothavu_Chinnavada|tanikella vk|
Simha|2010|Simha_(film)|balayya nayan brahmi kota venumadhav|
Arjun|2004|Arjun_(2004_film)|mahesh shriya prakash tanikella msn nassar|
Sammohanam|2018|Sammohanam|tanikella naresh|
Nijam|2003|Nijam|mahesh gopi brahmi prakash jpr|
Mr. Majnu|2019|Mr._Majnu|raoramesh ajay subbaraju nagababu|
NTR: Kathanayakudu|2019|NTR:_Kathanayakudu|balayya rana rakul shriya nithya brahmi prakash nassar muralis vk naresh|Kathanayakudu;N. T. Rama Rao: Kathanayakudu
The Warriorr|2022|The_Warriorr|ram posani ajay|The Warrior
Sainikudu|2006|Sainikudu|mahesh trisha prakash kota ajay|Sanikudu
Premam|2016|Premam_(2016_film)|nag venky chay shruti sreddy|
Bunny|2005|Bunny_(2005_film)|bunny prakash msn venumadhav raghubabu mukesh|
Samajavaragamana|2023|Samajavaragamana_(film)|vk raghubabu naresh|
Usha Parinayam|2024|Usha_Parinayam_(2024_film)|ali vk|
Sahasam|2013|Sahasam_(2013_film)|gopi ali|
Gunde Jaari Gallanthayyinde|2013|Gunde_Jaari_Gallanthayyinde|nithiin nithya ali raghubabu|Gunde Jaari Gallanthayindhe
Jaanu|2020|Jaanu_(2020_film)|sam tanikella vk raghubabu|
Aadhi|2002|Aadhi_(2002_film)|ntr ali msn venumadhav raghubabu|Aadi
Don|2007|Don_(2007_film)|nag anushka kota nassar|
Oohalu Gusagusalade|2014|Oohalu_Gusagusalade|raoramesh posani pragathi|
Padi Padi Leche Manasu|2018|Padi_Padi_Leche_Manasu|saipallavi sunil muralis vk ajay|
Teen Maar|2011|Teen_Maar|pk trisha tanikella ali msn sonu mukesh pragathi|Theen Maar
Puli|2010|Puli_(2010_film)|pk shriya ali nassar|
Run Raja Run|2014|Run_Raja_Run|kota ali vk|
Savyasachi|2018|Savyasachi_(2018_film)|chay raoramesh vk|
Stalin|2006|Stalin_(2006_film)|chiru anushka trisha brahmi prakash sunil subbaraju mukesh|
Nene Raju Nene Mantri|2017|Nene_Raju_Nene_Mantri|rana kajal tanikella posani ajay jpr|
Soggade Chinni Nayana|2016|Soggade_Chinni_Nayana|nag anushka brahmi ramya nassar posani vk nagababu|
Takkari Donga|2002|Takkari_Donga|mahesh tanikella|
Ready|2008|Ready_(2008_film)|ram tam genelia brahmi kota tanikella sunil msn nassar jpr sreddy nagababu pragathi|
Venky Mama|2019|Venky_Mama|venky chay prakash nassar raoramesh raghubabu|
Sathamanam Bhavati|2017|Sathamanam_Bhavati|prakash tanikella jayasudha naresh|Shatamanam Bhavati
Srinivasa Kalyanam|2018|Srinivasa_Kalyanam_(2018_film)|nithiin prakash jayasudha ajay rajendra naresh|
Munna|2007|Munna_(2007_film)|prabhas ileana shriya prakash kota tanikella venumadhav posani raghubabu|
Varudu|2010|Varudu|bunny brahmi ali sunil nassar raoramesh sayaji naresh|
Sakthi|2011|Sakthi_(2011_film)|ntr ileana brahmi ali msn venumadhav nassar sonu sayaji pragathi|Shakti;Shakthi
Aadavari Matalaku Arthale Verule|2007|Aadavari_Matalaku_Arthale_Verule|venky trisha kota sunil|Adavari Matalaku Ardhalu Verule;Adavari Matalaku Ardhale Verule;Aduvari Matalaku Ardhalu Verule;Aadavari Matalaku Ardhalu Verule;Aadavari Matalaku Ardhale Verule
Rakhi|2006|Rakhi_(2006_film)|ntr ileana brahmi prakash kota tanikella sunil msn sayaji|
Balu|2005|Balu_(film)|pk shriya brahmi tanikella sunil msn jayasudha|
Vunnadhi Okate Zindagi|2017|Vunnadhi_Okate_Zindagi|ram vk|
Balupu|2013|Balupu|ravi shruti brahmi prakash ali nassar raoramesh ajay raghubabu jpr sreddy|
Ek Niranjan|2009|Ek_Niranjan|prabhas brahmi tanikella ali sunil venumadhav sonu posani|
Naani|2004|Naani|mahesh brahmi kota ali sunil nassar|
Macherla Niyojakavargam|2022|Macherla_Niyojakavargam|nithiin muralis vk rajendra samuthirakani|
Chal Mohan Ranga|2018|Chal_Mohan_Ranga|nithiin raoramesh naresh pragathi|
Prati Roju Pandage|2019|Prati_Roju_Pandage|raoramesh muralis sathyaraj ajay naresh|
K-Ramp|2025|K-Ramp|ali vk ajay naresh sreddy|
Pournami|2006|Pournami_(film)|prabhas trisha brahmi kota tanikella sunil ajay subbaraju mukesh|
Lie|2017|Lie_(film)|nithiin nassar ajay|
Khadgam|2002|Khadgam|ravi prakash msn srikanth subbaraju raghubabu|
Malli Malli Idi Rani Roju|2015|Malli_Malli_Idi_Rani_Roju|nithya nassar|Malli Malli Idhi Rani Roju
Jaya Janaki Nayaka|2017|Jaya_Janaki_Nayaka|rakul jagapathi|
Godse|2022|Godse_(film)|tanikella nagababu|
Amar Akbar Anthony|2018|Amar_Akbar_Anthony_(2018_film)|ravi ileana tanikella sunil vk sayaji raghubabu jpr sreddy|Amar Akbar Antony;Amar Akbhar Anthoni;Amar Akbar Anthoni
Majnu|2016|Majnu_(2016_film)|nani posani vk|
Mirapakay|2011|Mirapakay|ravi prakash kota ali sunil raoramesh ajay nagababu|Mirapakaya;Mirapakaay
Kick 2|2015|Kick_2|ravi ileana rakul brahmi tanikella posani raghubabu sreddy|
Oh My Friend|2011|Oh_My_Friend|shruti tanikella ali raghubabu|
PSV Garuda Vega|2017|PSV_Garuda_Vega|ali nassar posani sayaji|Garuda Vega
Konchem Ishtam Konchem Kashtam|2009|Konchem_Ishtam_Konchem_Kashtam|tam brahmi prakash venumadhav ramya nassar raghubabu|Konchem Ishtamga Konchem Kashtamga;Konchem Istam Konchem Kastam
Johnny|2003|Johnny_(2003_film)|pk ali msn|
Chakram|2005|Chakram_(2005_film)|prabhas brahmi prakash tanikella msn venumadhav raghubabu sreddy|
Power|2014|Power_(2014_Telugu_film)|ravi brahmi prakash kota posani ajay subbaraju mukesh pragathi|
Bengal Tiger|2015|Bengal_Tiger_(2015_film)|ravi tam brahmi tanikella nassar raoramesh posani sayaji raghubabu pragathi|
Kuselan|2008|Kuselan|nayan brahmi tanikella|Kuchelan
Ashta Chamma|2008|Ashta_Chamma|nani tanikella|Ashta Chemma
Gudumba Shankar|2004|Gudumba_Shankar|pk brahmi kota ali sunil venumadhav sayaji raghubabu|
Oy!|2009|Oy!_(film)|tanikella ali sunil msn|
Goutham Nanda|2017|Goutham_Nanda|gopi tanikella vk ajay mukesh jpr|Gautham Nanda
Ragada|2010|Ragada|nag anushka brahmi kota tanikella raghubabu|
Dubai Seenu|2007|Dubai_Seenu|ravi nayan brahmi sunil venumadhav sayaji raghubabu sreddy|Dubai Sheenu;Dubai Sreenu;Dubai Srinu
Yeto Vellipoyindhi Manasu|2012|Yeto_Vellipoyindhi_Manasu|nani sam|
Endukante Premanta|2012|Endukante_Premanta|ram tam brahmi sayaji raghubabu|Endhukante Premanta
Touch Chesi Chudu|2018|Touch_Chesi_Chudu|ravi muralis vk sayaji ajay raghubabu|
Kantri|2008|Kantri|ntr brahmi prakash kota ali sunil msn muralis sayaji subbaraju raghubabu mukesh jpr sreddy|Kanthri
Brahma Anandam|2025|Brahma_Anandam|brahmi tanikella vk raghubabu|
Venky|2004|Venky|ravi brahmi tanikella venumadhav sreddy|
Don Seenu|2010|Don_Seenu|ravi shriya brahmi ali venumadhav sayaji raghubabu srihari|
Mahanubhavudu|2017|Mahanubhavudu|nassar vk raghubabu|
Bhimaa|2024|Bhimaa|gopi nassar vk raghubabu naresh|
NTR: Mahanayakudu|2019|NTR:_Mahanayakudu|balayya rana vk|Mahanayakudu;N. T. Rama Rao: Mahanayakudu
Allare Allari|2007|Allare_Allari|brahmi ali msn venumadhav raghubabu|
Idhe Maa Katha|2021|Idhe_Maa_Katha|srikanth subbaraju|
Gangotri|2003|Gangotri_(2003_film)|bunny brahmi prakash tanikella sunil msn pragathi|
Amma Nanna O Tamila Ammayi|2003|Amma_Nanna_O_Tamila_Ammayi|ravi prakash ali msn jayasudha subbaraju|Amma Nana O Tamila Ammayi;Amma Nanna O Tamila Ammai
Neninthe|2008|Neninthe|ravi brahmi msn venumadhav sayaji subbaraju raghubabu|
Shankar Dada Zindabad|2007|Shankar_Dada_Zindabad|chiru pk bunny ravi brahmi sunil venumadhav srikanth sayaji nagababu|Shankar Dada Jindabad
Sri Rama Rajyam|2011|Sri_Rama_Rajyam|balayya nayan brahmi srikanth|
Hyper|2016|Hyper_(2016_film)|ram raoramesh muralis posani sathyaraj sayaji naresh jpr|
Daruvu|2012|Daruvu|ravi brahmi msn jayasudha vk sayaji raghubabu sreddy|
Life Is Beautiful|2012|Life_Is_Beautiful_(2012_film)|vd shriya|
Oka Laila Kosam|2014|Oka_Laila_Kosam|chay pooja ali raoramesh posani vk sayaji raghubabu sreddy|Okalailakosam.com
Maha Samudram|2021|Maha_Samudram|jagapathi raoramesh|
Yogi|2007|Yogi_(2007_film)|prabhas nayan kota ali sunil msn venumadhav subbaraju|
Anji|2004|Anji_(film)|chiru msn ramya nagababu|
Shailaja Reddy Alludu|2018|Shailaja_Reddy_Alludu|chay ramya muralis vk raghubabu naresh|Sailaja Reddy Alludu
118|2019|118_(film)|nassar subbaraju|
Manamantha|2016|Manamantha|brahmi nassar vk|
Kandireega|2011|Kandireega|ram brahmi msn sonu raghubabu jpr sreddy pragathi|Kandiriga
Annavaram|2006|Annavaram_(film)|pk brahmi tanikella ali sunil msn venumadhav raghubabu nagababu|
Size Zero|2015|Size_Zero|nag rana anushka kajal tam brahmi prakash tanikella ali raoramesh posani|
Raju Gari Gadhi 2|2017|Raju_Gari_Gadhi_2|nag sam raoramesh vk naresh|
Eedo Rakam Aado Rakam|2016|Eedo_Rakam_Aado_Rakam|sunil posani vk rajendra|
Heart Attack|2014|Heart_Attack_(2014_film)|nithiin brahmi prakash ali ajay|
Jai Simha|2018|Jai_Simha|balayya nayan brahmi prakash jpr|
Idiot|2002|Idiot_(2002_film)|ravi prakash kota ali msn sreddy|
Bangaram|2006|Bangaram_(film)|pk trisha tanikella ali msn venumadhav raghubabu mukesh sreddy|
Bhadra|2005|Bhadra_(2005_film)|ravi prakash sunil subbaraju|
Nela Ticket|2018|Nela_Ticket|ravi brahmi tanikella ali jagapathi posani ajay subbaraju raghubabu jpr|
Narasimha Naidu|2001|Narasimha_Naidu|balayya brahmi tanikella mukesh jpr|
Rarandoi Veduka Chudham|2017|Rarandoi_Veduka_Chudham|chay rakul jagapathi posani vk raghubabu|Rarandoy Veduka Chuddam;RaRandoy vaduka chudam
Loukyam|2014|Loukyam|gopi rakul brahmi posani raghubabu mukesh pragathi|
Guru|2017|Guru_(2017_film)|venky tanikella nassar raghubabu|
Neevevaro|2018|Neevevaro|nani vk|
Supreme|2016|Supreme_(film)|tanikella ali posani vk raghubabu rajendra jpr sreddy|
Pataas|2015|Pataas|msn posani jpr sreddy|Patas
Pandaga Chesko|2015|Pandaga_Chesko|ram rakul brahmi msn raoramesh vk raghubabu jpr|
Krishna|2008|Krishna_(2008_film)|ravi trisha brahmi kota tanikella sunil msn venumadhav sayaji raghubabu jpr|
Krishnam Vande Jagadgurum|2012|Krishnam_Vande_Jagadgurum|venky rana nayan brahmi kota muralis posani raghubabu|
Paisa Vasool|2017|Paisa_Vasool_(2017_film)|balayya shriya ali|
Manmadhudu 2|2019|Manmadhudu_2|nag sam rakul keerthy brahmi raoramesh vk|
Denikaina Ready|2012|Denikaina_Ready|brahmi kota msn vk subbaraju raghubabu pragathi|Dhenikaina Ready
Akhil|2015|Akhil_(film)|nag brahmi vk rajendra jpr|
Payanam|2011|Payanam_(2011_film)|nag brahmi prakash|
Damarukam|2012|Damarukam|nag anushka brahmi prakash msn ajay raghubabu pragathi|Dhamarukam
Sambho Siva Sambho|2010|Sambho_Siva_Sambho|ravi kota tanikella sunil raoramesh mukesh samuthirakani|Shambo Shiva Shambo
Pandavulu Pandavulu Tummeda|2014|Pandavulu_Pandavulu_Tummeda|brahmi ali msn vk raghubabu mukesh mohanbabu|Pandavulu Pandavulu Tummada;Pandavulu Pandavulu Thummeda
Golimaar|2010|Golimaar_(film)|gopi prakash ali msn nassar|
Jagadam|2007|Jagadam|ram prakash tanikella venumadhav raghubabu|
Subramanyam for Sale|2015|Subramanyam_for_Sale|brahmi kota raoramesh ajay naresh nagababu pragathi|Subrahmanyam for Sale
Rowdy|2014|Rowdy_(2014_film)|tanikella jayasudha mohanbabu|
Eeswar|2002|Eeswar|prabhas brahmi|Eeshwar
Andala Rakshasi|2012|Andala_Rakshasi|raoramesh vk pragathi|
Samba|2004|Samba_(2004_film)|ntr genelia prakash tanikella ali venumadhav subbaraju raghubabu pragathi|
180|2011|180_(2011_Indian_film)|nithya tanikella msn|
Super|2005|Super_(2005_film)|nag anushka brahmi kota ali sunil venumadhav sonu sayaji pragathi|
Pandurangadu|2008|Pandurangadu|balayya brahmi ali sunil mohanbabu|Pandurangan;Pandu Rangudu;Panduranga
Naa Autograph|2004|Naa_Autograph|ravi brahmi prakash sunil venumadhav|
Dohchay|2015|Dohchay|chay brahmi raoramesh posani|
Saleem|2009|Saleem_(film)|ileana brahmi tanikella ali msn raghubabu mukesh mohanbabu jpr pragathi|
Ranarangam|2019|Ranarangam|kajal muralis ajay|
Bobby|2002|Bobby_(2002_film)|mahesh brahmi prakash sunil posani pragathi|
Alludu Seenu|2014|Alludu_Seenu|sam tam brahmi prakash tanikella vk raghubabu|Alludu Sreenu
Darling (2024)|2024|Darling_(2024_film)|brahmi raghubabu|
Krishnarjuna|2008|Krishnarjuna|nag brahmi tanikella sunil msn venumadhav nassar raghubabu mohanbabu sreddy|
Jawaan|2017|Jawaan|kota subbaraju nagababu|
Anukshanam|2014|Anukshanam|brahmi kota|
Chintakayala Ravi|2008|Chintakayala_Ravi|venky ntr anushka brahmi ali sunil msn venumadhav sayaji ajay raghubabu sreddy pragathi|
Kavacham|2018|Kavacham_(2018_film)|kajal posani ajay mukesh|
Appatlo Okadundevadu|2016|Appatlo_Okadundevadu|nassar vk ajay sreddy|Appatlo Okadundevaadu
Chanakya|2018|Chanakya_(2019_film)|gopi ali sunil nassar raghubabu|
Dictator|2016|Dictator_(2016_film)|balayya nassar posani vk sayaji ajay raghubabu|
Tadakha|2013|Tadakha|chay tam brahmi sunil vk raghubabu jpr sreddy|Thadaka;Tadka
Saakshyam|2018|Saakshyam|pooja jagapathi raoramesh posani vk raghubabu|Sakshyam
Devudu Chesina Manushulu|2012|Devudu_Chesina_Manushulu_(2012_film)|ravi ileana brahmi prakash ali msn subbaraju|
Okkadunnadu|2007|Okkadunnadu|gopi brahmi tanikella nassar raoramesh raghubabu pragathi|Okadunnadu;Okadunadu;Okkadunadu
Kotha Bangaru Lokam|2008|Kotha_Bangaru_Lokam|brahmi prakash raoramesh jayasudha|
Daddy|2001|Daddy_(2001_film)|chiru bunny kota msn rajendra|
Current Theega|2014|Current_Theega|rakul tanikella jagapathi vk raghubabu|
Arjun Suravaram|2019|Arjun_Suravaram|posani vk pragathi|
Jai Chiranjeeva|2005|Jai_Chiranjeeva|chiru brahmi tanikella sunil msn venumadhav jpr|
Raghavendra|2003|Raghavendra_(film)|prabhas brahmi kota raghubabu|
Santosham|2002|Santosham_(2002_film)|nag shriya brahmi kota tanikella sunil|
Andhrawala|2004|Andhrawala|ntr brahmi msn venumadhav nassar sayaji raghubabu|
Dhoni|2012|Dhoni_(film)|brahmi prakash tanikella nassar muralis|
Jhummandi Naadam|2010|Jhummandi_Naadam|brahmi tanikella ali msn mohanbabu pragathi|
Urvasivo Rakshasivo|2022|Urvasivo_Rakshasivo|sunil posani vk|
Shivam|2015|Shivam_(2015_Telugu_film)|ram brahmi posani naresh jpr sreddy|
Dwaraka|2017|Dwaraka_(film)|vd prakash muralis raghubabu|
Namo Venkatesa|2010|Namo_Venkatesa|venky trisha brahmi kota ali msn subbaraju raghubabu mukesh jpr sreddy pragathi|
Babu Baga Busy|2017|Babu_Baga_Busy|tanikella posani|Babu Baaga Busy
Narasimhudu|2005|Narasimhudu|ntr brahmi tanikella ali venumadhav jpr|Narasimhadu;Narasimha
Uu Kodathara? Ulikki Padathara?|2012|Uu_Kodathara?_Ulikki_Padathara?|balayya sonu ajay raghubabu sreddy|
Okka Magaadu|2008|Okka_Magaadu|balayya anushka kota subbaraju raghubabu|Okka Magadu;Oka magadu
Ghaati|2025|Ghaati|anushka jagapathi|
Naa Alludu|2005|Naa_Alludu|ntr genelia shriya brahmi kota ali ramya nassar|
Adavi Ramudu|2004|Adavi_Ramudu_(2004_film)|prabhas brahmi venumadhav ramya nassar|
Lakshmi|2006|Lakshmi_(2006_film)|venky nayan brahmi sunil venumadhav sayaji|Laxmi
Nagavalli|2010|Nagavalli_(film)|venky anushka brahmi msn|Naagavalli
Aadikeshava|2023|Aadikeshava|sreeleela tanikella|
Mr. Nookayya|2012|Mr._Nookayya|brahmi muralis vk raghubabu|
Lakshmi Narasimha|2004|Lakshmi_Narasimha_(film)|balayya brahmi prakash sunil msn raoramesh sayaji raghubabu mukesh|
Orey Bujjiga|2020|Orey_Bujjiga|posani naresh|
Veera|2011|Veera_(2011_film)|ravi kajal brahmi ali venumadhav nassar ajay subbaraju sreddy nagababu pragathi|
Rajanna|2011|Rajanna|nag nassar ajay mukesh|
Chennakesava Reddy|2002|Chennakesava_Reddy|balayya shriya brahmi ali msn venumadhav raghubabu jpr|Chennekeshava Reddy;Chennakesva Reddy;Chennakeshava Reddy
Sudigadu|2012|Sudigadu|brahmi ali msn venumadhav posani sayaji raghubabu jpr sreddy|Sudigaadu
Yuddham Sharanam|2017|Yuddham_Sharanam|chay raoramesh muralis srikanth|Yuddam Saranam
Mukunda|2014|Mukunda|varun pooja prakash ali nassar raoramesh subbaraju raghubabu|
Anaganaga O Dheerudu|2011|Anaganaga_O_Dheerudu|shruti brahmi tanikella ali|Anagananga Oka Dheerudu
Tulasi|2007|Tulasi_(2007_film)|venky nayan shriya brahmi tanikella ali ramya subbaraju raghubabu jpr|
Dhada|2011|Dhada|chay kajal brahmi tanikella venumadhav mukesh|
Nenu Meeku Telusa?|2008|Nenu_Meeku_Telusa?|brahmi tanikella ali sunil nassar|
Keshava|2017|Keshava_(film)|raoramesh vk ajay|
Surya vs Surya|2015|Surya_vs_Surya|tanikella raoramesh sayaji|
Dongaata|2015|Dongaata_(2015_film)|nag ravi nani rana brahmi jpr pragathi|
Josh|2009|Josh_(2009_Telugu_film)|chay brahmi prakash sunil|
Jil|2015|Jil_(film)|gopi posani|Jill
Yagavarayinum Naa Kaakka|2015|Yagavarayinum_Naa_Kaakka|nassar pragathi|Yagavarayinum Na Kaakka
Winner|2017|Winner_(2017_film)|rakul ali jagapathi vk raghubabu mukesh|
Sarocharu|2012|Sarocharu|ravi kajal brahmi msn jayasudha sreddy|Saaroccharu
Rama Rama Krishna Krishna|2010|Rama_Rama_Krishna_Krishna|ram brahmi nassar sayaji sreddy pragathi|
Ongole Gittha|2013|Ongole_Gittha|ram prakash ali ajay raghubabu jpr|Ongole Gitta;Ongole Githa
Jayam|2002|Jayam_(2002_film)|gopi nithiin|
Style|2006|Style_(2006_film)|chiru nag jayasudha|
Loafer|2015|Loafer_(2015_film)|varun brahmi ali posani mukesh|
Andarivaadu|2005|Andarivaadu|chiru brahmi prakash sunil msn venumadhav nassar sayaji|Andarivadu
Sri Ramadasu|2006|Sri_Ramadasu|nag brahmi tanikella ali sunil venumadhav nassar raghubabu jpr nagababu|
Pantham|2018|Pantham|gopi tanikella sayaji ajay raghubabu mukesh jpr sreddy|
Chinnadana Nee Kosam|2014|Chinnadana_Nee_Kosam|nithiin ali nassar naresh|
Sankranti|2005|Sankranti_(film)|venky prakash tanikella venumadhav srikanth|Sankranthi
Itlu Maredumilli Prajaneekam|2022|Itlu_Maredumilli_Prajaneekam|vk raghubabu|
Jigel|2025|Jigel|posani sayaji raghubabu|
Shamantakamani|2017|Shamantakamani|tanikella rajendra|Shamanthakamani;Samanthakamani
Bodyguard|2012|Bodyguard_(2012_film)|venky trisha prakash kota tanikella ali msn venumadhav subbaraju jpr pragathi|
Venkatadri Express|2013|Venkatadri_Express_(film)|rakul msn jpr|
Sivamani|2003|Sivamani_(film)|nag prakash ali msn|
Potugadu|2013|Potugadu|brahmi posani sayaji raghubabu sreddy|
Naaga|2003|Naaga|ntr tanikella sunil msn venumadhav nassar sreddy|
Vasu|2002|Vasu_(film)|venky ali sunil msn|
Bindaas|2010|Bindaas_(2010_film)|brahmi sunil msn vk subbaraju raghubabu jpr|
Allari Ramudu|2002|Allari_Ramudu|ntr raghubabu naresh jpr|
Lion|2015|Lion_(2015_film)|balayya trisha brahmi prakash kota ali msn posani jayasudha|
Anjaneyulu|2009|Anjaneyulu_(film)|ravi nayan brahmi prakash kota msn nassar sonu jpr sreddy|
Babu Bangaram|2016|Babu_Bangaram|venky nayan brahmi muralis posani vk raghubabu|
Autonagar Surya|2014|Autonagar_Surya|chay sam brahmi tanikella msn venumadhav ajay raghubabu jpr|
Parama Veera Chakra|2011|Parama_Veera_Chakra|balayya brahmi kota ali jayasudha raghubabu|Param Vir Chakra
Sree|2005|Sree_(film)|tam brahmi sunil ajay raghubabu mohanbabu jpr nagababu|
Luckunnodu|2017|Luckunnodu|tanikella posani vk raghubabu mohanbabu|
Vastadu Naa Raju|2011|Vastadu_Naa_Raju|brahmi prakash tanikella sayaji ajay pragathi|
Nenu Naa Rakshasi|2011|Nenu_Naa_Rakshasi|rana ileana kota ali venumadhav sayaji subbaraju raghubabu sreddy nagababu|
Ism|2016|Ism_(film)|tanikella ali jagapathi posani vk jpr|
Veera Bhoga Vasantha Rayalu|2018|Veera_Bhoga_Vasantha_Rayalu|shriya sreddy|Veera Bhoga Vasanta Rayalu
Om Namo Venkatesaya|2017|Om_Namo_Venkatesaya|nag anushka brahmi tanikella jagapathi raoramesh vk ajay raghubabu|
Sri Manjunatha|2001|Sri_Manjunatha_(film)|chiru brahmi tanikella|
Shadow|2013|Shadow_(2013_film)|venky msn nassar raoramesh vk srikanth sayaji subbaraju jpr sreddy nagababu|
Aata|2007|Aata_(2007_film)|ileana brahmi sunil sayaji jpr|
Masala|2013|Masala_(2013_film)|venky ram brahmi ali msn venumadhav posani jpr|
Oxygen|2017|Oxygen_(2017_film)|gopi ali jagapathi vk sayaji raghubabu|
Ninu Veedani Needanu Nene|2019|Ninu_Veedani_Needanu_Nene|muralis posani vk pragathi|
Devadasu|2006|Devadasu_(2006_film)|ram ileana shriya msn venumadhav sayaji|
Subbu|2001|Subbu|ntr brahmi msn venumadhav|
Nippu|2012|Nippu|ravi brahmi raghubabu rajendra jpr pragathi|
Greeku Veerudu|2013|Greeku_Veerudu|nag nayan brahmi kota ali msn venumadhav vk raghubabu jpr|
Khatarnak|2006|Khatarnak_(2006_film)|ravi ileana brahmi prakash kota ali msn venumadhav raghubabu|
Enakku 20 Unakku 18|2003|Enakku_20_Unakku_18|trisha shriya tanikella sunil|Ennakku 20 unnakku 18;Ennaku 20 Unnaku 18;Enaku 20 Unaku 18
Astram|2006|Astram_(film)|anushka raghubabu|
Gayatri|2018|Gayatri_(2018_film)|shriya brahmi kota tanikella ali posani raghubabu mohanbabu|
Jaguar|2016|Jaguar_(2016_film)|tam brahmi jagapathi ramya raoramesh raghubabu|
Inttelligent|2018|Inttelligent|brahmi nassar posani sayaji raghubabu jpr|Intelligent
Entha Manchivaadavuraa|2020|Entha_Manchivaadavuraa|tanikella vk naresh|Enrha Manchivadavuraa;Entha Manchivadavuraa
Political Rowdy|2005|Political_Rowdy|brahmi prakash kota tanikella ali sunil venumadhav raghubabu mohanbabu|
Cinema Choopistha Mava|2015|Cinema_Choopistha_Mava|brahmi raoramesh posani|
Suryam|2004|Suryam|brahmi kota ali sunil venumadhav subbaraju raghubabu mukesh mohanbabu|
Maska|2009|Maska_(2009_film)|ram brahmi prakash sunil msn venumadhav mukesh naresh|
Sri Anjaneyam|2004|Sri_Anjaneyam|nithiin brahmi prakash ramya subbaraju|
Manasantha Nuvve|2001|Manasantha_Nuvve|brahmi tanikella sunil|Manasanta Nuvve
Kota Bommali PS|2023|Kota_Bommali_PS|muralis srikanth|
Arjuna Phalguna|2021|Arjuna_Phalguna|subbaraju naresh|
Pilla Nuvvu Leni Jeevitham|2014|Pilla_Nuvvu_Leni_Jeevitham|brahmi prakash jagapathi sayaji raghubabu jpr|Pilla Nuvvu Leni Jeevitam
Dil|2003|Dil_(2003_film)|nithiin prakash msn venumadhav raghubabu|
Allari Pidugu|2005|Allari_Pidugu|balayya brahmi prakash kota tanikella subbaraju raghubabu mukesh|
Achari America Yatra|2018|Achari_America_Yatra|brahmi kota posani|
Officer|2018|Officer_(2018_film)|nag sayaji ajay|
Raju Bhai|2007|Raju_Bhai|brahmi tanikella ali sunil msn raghubabu|
MLA|2018|MLA_(2018_Telugu_film)|kajal brahmi posani vk ajay jpr samuthirakani|
Shourya|2016|Shourya_(2016_film)|brahmi prakash sayaji subbaraju|
Solo|2011|Solo_(2011_film)|prakash ali msn raoramesh jayasudha sayaji sreddy|
Manchi Rojulochaie|2021|Manchi_Rojulochaie|vk sreddy|
Shirdi Sai|2012|Shirdi_Sai|nag brahmi tanikella ali srikanth sayaji srihari|
Mithunam|2012|Mithunam_(2012_film)|brahmi prakash|Midhunam
Prathinidhi|2014|Prathinidhi|kota posani jpr|
Game|2006|Game_(2006_film)|shriya brahmi tanikella sunil posani subbaraju raghubabu mohanbabu|
Ganesh|2009|Ganesh_(2009_film)|ram kajal brahmi|
Boss|2006|Boss_(2006_film)|nag nayan shriya brahmi tanikella ali sunil msn venumadhav nassar sayaji raghubabu|
Ullasamga Utsahamga|2008|Ullasamga_Utsahamga|brahmi sunil venumadhav|
Devi Putrudu|2001|Devi_Putrudu|venky kota ali msn|
Janda Pai Kapiraju|2015|Janda_Pai_Kapiraju|nani brahmi tanikella nassar vk sayaji|
Gunturodu|2017|Gunturodu|kota raoramesh rajendra|
Geethanjali|2014|Geethanjali_(2014_film)|brahmi ali raoramesh vk raghubabu sreddy|Geetanjali
Sarangapani Jathakam|2025|Sarangapani_Jathakam|tanikella vk naresh|
Mister|2017|Mister_(2017_film)|varun tanikella nassar muralis raghubabu sreddy|
Raju Maharaju|2009|Raju_Maharaju|brahmi sunil msn ramya nassar jayasudha raghubabu mohanbabu jpr|
Vishnu|2003|Vishnu_(2003_film)|brahmi tanikella jayasudha raghubabu|
Speedunnodu|2016|Speedunnodu|tam prakash ali raoramesh posani sreddy pragathi|
Shock|2006|Shock_(2006_film)|ravi brahmi kota subbaraju raghubabu nagababu|
Bhageeratha|2005|Bhageeratha_(film)|ravi shriya brahmi prakash sunil venumadhav nassar jpr sreddy|Bhagiratha
Lakshyam|2007|Lakshyam_(2007_film)|gopi anushka brahmi kota ali venumadhav jagapathi raghubabu sreddy pragathi|
Jyo Achyutananda|2016|Jyo_Achyutananda|nani tanikella|Jo Achyutananda
Buddy|2024|Buddy_(2024_film)|ali mukesh|
Mrugaraju|2001|Mrugaraju|chiru brahmi prakash msn nagababu|Mrigaraju
ABCD: American Born Confused Desi|2019|ABCD:_American_Born_Confused_Desi_(2019_film)|kota vk nagababu|
Radha|2017|Radha_(2017_film)|kota tanikella ali jpr pragathi|
Kedi|2010|Kedi_(2010_film)|nag anushka brahmi tanikella sunil sayaji|
Mehbooba|2018|Mehbooba_(2018_film)|muralis sayaji|
Raju Gari Gadhi|2015|Raju_Gari_Gadhi|brahmi posani raghubabu|
Anandam|2001|Anandam|brahmi tanikella msn jpr|
Vijetha|2018|Vijetha_(2018_film)|tanikella nassar muralis pragathi|
Baladoor|2008|Baladoor|ravi anushka brahmi sunil subbaraju|Baladur
Mogudu|2011|Mogudu_(film)|gopi venumadhav rajendra naresh|
Clap|2022|Clap_(film)|prakash nassar|
Anaamika|2014|Anaamika|nayan naresh|
Attack|2016|Attack_(2016_film)|prakash jagapathi|
Vennela|2005|Vennela|brahmi vk|
Tenali Ramakrishna BA. BL|2019|Tenali_Ramakrishna_BA._BL|muralis posani vk raghubabu|
Chandamama|2007|Chandamama_(2007_film)|kajal nagababu|
Adhinayakudu|2012|Adhinayakudu|balayya brahmi kota msn venumadhav muralis jayasudha|
Bendu Apparao R.M.P|2009|Bendu_Apparao_R.M.P|ali raghubabu sreddy|
Nenunnanu|2004|Nenunnanu|nag shriya brahmi tanikella ali sunil msn subbaraju mukesh|
Srimannarayana|2012|Srimannarayana|balayya kota msn raoramesh jpr|
James Bond|2015|James_Bond_(2015_film)|posani raghubabu jpr|
Vijayendra Varma|2004|Vijayendra_Varma|balayya brahmi msn venumadhav raghubabu mukesh|
Aaradugula Bullet|2017|Aaradugula_Bullet|gopi nayan brahmi prakash kota msn raoramesh sayaji jpr|
Rowdy Fellow|2014|Rowdy_Fellow|raoramesh posani ajay|
Avunu Valliddaru Ista Paddaru!|2002|Avunu_Valliddaru_Ista_Paddaru!|ravi kota tanikella msn jpr|Aunu Valliddaru Ishta Paddaru!
Adhipathi|2001|Adhipathi|nag brahmi kota tanikella ali msn mukesh mohanbabu jpr|Adhipati
Subash Chandra Bose|2005|Subash_Chandra_Bose_(film)|venky genelia shriya brahmi prakash kota tanikella ali sunil venumadhav subbaraju|Subhash Chandra Bose;Subhas Chandra Bose
Seema Tapakai|2011|Seema_Tapakai|brahmi msn raoramesh vk sayaji jpr|
Software Sudheer|2019|Software_Sudheer|nassar posani sayaji|
Chukkallo Chandrudu|2006|Chukkallo_Chandrudu|tanikella sunil|
Kousalya Krishnamurthy|2019|Kousalya_Krishnamurthy|vk rajendra|
Blade Babji|2008|Blade_Babji|brahmi venumadhav jpr sreddy|
Chaari 111|2024|Chaari_111|muralis vk|
Nuvvu Nenu|2001|Nuvvu_Nenu|tanikella sunil msn|Nuvu Nenu
Bhala Thandanana|2022|Bhala_Thandanana|posani sreddy|
Vasantam|2003|Vasantam|venky tanikella sunil|Vasantham
Arabia Kadali|2025|Arabia_Kadali|nassar raghubabu|
Nartanasala|2018|Nartanasala_(2018_film)|ajay jpr|
Maharathi|2007|Maharathi_(2007_film)|balayya ali venumadhav naresh jpr sreddy|Maharadhi
Courier Boy Kalyan|2015|Courier_Boy_Kalyan|nithiin brahmi nassar|
Andhrudu|2005|Andhrudu|gopi sunil sayaji|
Kithakithalu|2006|Kithakithalu|brahmi ali sunil msn venumadhav raghubabu jpr|Kithakitalu;Kitakitalu;Kitakithalu
Souryam|2008|Souryam|gopi anushka tanikella ali msn ajay raghubabu|
Rambha Urvasi Menaka|2026|Rambha_Urvasi_Menaka|vk ajay naresh sreddy|
Hanuman Junction|2001|Hanuman_Junction_(film)|brahmi ali msn venumadhav jagapathi jpr|
Mama Manchu Alludu Kanchu|2015|Mama_Manchu_Alludu_Kanchu|ali ramya mohanbabu|
Ride|2009|Ride_(2009_film)|nani brahmi|
Ranam|2006|Ranam_(2006_film)|gopi ali venumadhav|
Jagadguru Adi Shankara|2013|Jagadguru_Adi_Shankara|nag tanikella posani mohanbabu srihari nagababu|Sri Jagadguru Aadi Sankara;Jagadguru Adi Sankara
Routine Love Story|2012|Routine_Love_Story|msn vk|
Dongala Mutha|2011|Dongala_Mutha|ravi brahmi prakash sunil subbaraju|Dongala Mutta
Srirastu Subhamastu|2016|Srirastu_Subhamastu|prakash tanikella ali raoramesh subbaraju pragathi|
Prema Kavali|2011|Prema_Kavali|brahmi ali nassar jayasudha nagababu|
Silly Fellows|2018|Silly_Fellows|brahmi sunil posani jpr|
Bejawada|2011|Bejawada_(film)|chay brahmi kota msn ajay|
Palanati Brahmanaidu|2003|Palanati_Brahmanaidu_(film)|balayya brahmi ali mukesh jpr|Palnati Brahmanayudu
Satyam|2003|Satyam_(2003_film)|genelia brahmi kota tanikella|
Itlu Sravani Subramanyam|2001|Itlu_Sravani_Subramanyam|ravi tanikella msn|
Chandamama Kathalu|2014|Chandamama_Kathalu|vk naresh|
Sasirekha Parinayam|2009|Sasirekha_Parinayam_(film)|genelia msn subbaraju raghubabu|
Veerabhadra|2006|Veerabhadra_(film)|balayya brahmi prakash msn venumadhav sayaji ajay|
Katha Screenplay Darsakatvam Appalaraju|2011|Katha_Screenplay_Darsakatvam_Appalaraju|ravi brahmi kota tanikella ali sunil msn venumadhav ajay raghubabu jpr|Kadha Screenplay Darsakatvam Appalaraju;Katha Screenplay Darshakatvam Appalaraju
Athanokkade|2005|Athanokkade|brahmi prakash venumadhav ajay raghubabu|
Bhai|2013|Bhai_(2013_film)|nag brahmi msn sonu vk sayaji ajay raghubabu jpr|
Sontham|2002|Sontham_(2002_film)|tanikella ali sunil msn venumadhav naresh jpr|
Jayammu Nischayammu Raa|2016|Jayammu_Nischayammu_Raa_(2016_film)|posani sreddy|
Erra Bus|2014|Erra_Bus|brahmi ali msn nassar raghubabu|
Nakshatram|2017|Nakshatram_(film)|shriya prakash raghubabu|
Thikka|2016|Thikka|ali posani vk ajay raghubabu rajendra|
Sankham|2009|Sankham|gopi trisha kota ali venumadhav sathyaraj raghubabu sreddy|
Seema Sastri|2007|Seema_Sastri|brahmi ali msn venumadhav raghubabu jpr|Seema Shastri;Seema Sastry
Andari Bandhuvaya|2010|Andari_Bandhuvaya|msn naresh pragathi|Andari Banduvaya
Poola Rangadu|2012|Poola_Rangadu_(2012_film)|kota ali sunil raghubabu pragathi|
Nuvvu Leka Nenu Lenu|2002|Nuvvu_Leka_Nenu_Lenu|brahmi sunil msn pragathi|
Mahatma|2009|Mahatma_(film)|brahmi srikanth jpr|
Aatadista|2008|Aatadista|nithiin kajal venumadhav jayasudha nagababu|Atadista
Yamudiki Mogudu|2012|Yamudiki_Mogudu_(2012_film)|tanikella ramya sayaji raghubabu naresh|
Baava|2010|Baava|brahmi tanikella ali raghubabu rajendra sreddy|Bava
Okka Ammayi Thappa|2016|Okka_Ammayi_Thappa|nithya tanikella ali ajay|
Amma Rajyam Lo Kadapa Biddalu|2019|Amma_Rajyam_Lo_Kadapa_Biddalu|brahmi ali|
Amma Cheppindi|2006|Amma_Cheppindi|tanikella nagababu|
Pellam Oorelithe|2003|Pellam_Oorelithe|brahmi ali sunil msn srikanth|Pellam Oorelite
Ami Thumi|2017|Ami_Thumi|tanikella vk|
Rechipo|2009|Rechipo|nithiin ileana tanikella sunil msn venumadhav raghubabu|
Rey|2014|Rey_(film)|brahmi kota tanikella ali msn venumadhav raoramesh raghubabu naresh jpr|
Ra Ra... Krishnayya|2014|Ra_Ra..._Krishnayya|tanikella jagapathi|
Soukhyam|2015|Soukhyam|gopi brahmi posani raghubabu mukesh jpr pragathi|
Ramam Raghavam|2025|Ramam_Raghavam|sunil vk raghubabu sreddy samuthirakani|
Naa Nuvve|2018|Naa_Nuvve|tam tanikella posani vk|
Jabardasth|2013|Jabardasth_(film)|sam nithya vk sayaji raghubabu srihari pragathi|
Raju Gadu|2018|Raju_Gadu|raoramesh subbaraju rajendra|
Kevvu Keka|2013|Kevvu_Keka|ali msn|
Ontari|2008|Ontari_(film)|gopi brahmi ali sunil sayaji ajay raghubabu naresh|
Lovely|2012|Lovely_(2012_film)|tanikella vk rajendra|
Panchakshari|2010|Panchakshari|anushka brahmi nassar raghubabu|
Guntur Talkies|2016|Guntur_Talkies|raghubabu naresh|
Kittu Unnadu Jagratha|2017|Kittu_Unnadu_Jagratha|vk raghubabu nagababu|
Nuvva Nena|2012|Nuvva_Nena|shriya brahmi ali sreddy|
Mitrudu|2009|Mitrudu|balayya brahmi raghubabu sreddy pragathi|Mithrudu
1st Rank Raju|2019|1st_Rank_Raju_(2019_film)|brahmi prakash tanikella raoramesh posani vk naresh|1st Rank Raju Telugu
Bhale Dongalu|2008|Bhale_Dongalu|ileana brahmi sunil msn venumadhav jagapathi|
Andhhagadu|2017|Andhhagadu|brahmi sayaji rajendra jpr|
24 Kisses|2018|24_Kisses|raoramesh naresh|
Yamaleela 2|2014|Yamaleela_2|brahmi kota ali msn raoramesh sayaji mohanbabu|
Allari Bullodu|2005|Allari_Bullodu|nithiin trisha brahmi kota tanikella ali sunil venumadhav|
Yagnam|2004|Yagnam_(2004_film)|gopi prakash raghubabu|
Aatagallu|2018|Aatagallu|brahmi jagapathi subbaraju|
Missamma|2003|Missamma_(2003_film)|tanikella msn raghubabu|
Bommana Brothers Chandana Sisters|2008|Bommana_Brothers_Chandana_Sisters|kota tanikella raghubabu|
Veede|2003|Veede|ravi brahmi ali msn venumadhav sayaji|
Hare Ram|2008|Hare_Ram|brahmi kota ali venumadhav raghubabu|
Eduruleni Manishi|2001|Eduruleni_Manishi_(2001_film)|nag brahmi kota ali venumadhav nassar|
Wanted|2011|Wanted_(2011_film)|gopi brahmi prakash ali nassar jayasudha subbaraju raghubabu|
Seeta Ramula Kalyanam Lankalo|2010|Seeta_Ramula_Kalyanam_Lankalo|nithiin brahmi ali msn venumadhav subbaraju jpr pragathi|Seetharamula Kalyanam;Seetha Ramula Kalyanam Lankalo;Seeta Ramula Kalyanam
Dongodu|2003|Dongodu|ravi brahmi tanikella ali sunil msn|
Gouravam|2013|Gouravam_(2013_film)|prakash nassar|Gauravam
Kotha Janta|2014|Kotha_Janta|raoramesh posani|
Laddu Babu|2014|Laddu_Babu|brahmi kota ali msn jpr|
Naa Ishtam|2012|Naa_Ishtam|rana genelia brahmi ali nassar subbaraju raghubabu pragathi|
Oka Manasu|2016|Oka_Manasu|raoramesh vk pragathi|
Intlo Deyyam Nakem Bhayam|2016|Intlo_Deyyam_Nakem_Bhayam|brahmi rajendra jpr pragathi|
Jodi|2019|Jodi_(2019_film)|vk naresh|
Kushi Kushiga|2004|Kushi_Kushiga|ali sunil msn jagapathi ramya pragathi|Kushikushigaa
All the Best|2012|All_the_Best_(film)|brahmi kota raoramesh srikanth raghubabu pragathi|
Krishnamma Kalipindi Iddarini|2015|Krishnamma_Kalipindi_Iddarini|chay rana posani raghubabu pragathi|
Evadi Gola Vaadidhi|2005|Evadi_Gola_Vaadidhi|brahmi ali jpr|Evadi Gola Vaadidi
Aha Naa Pellanta!|2011|Aha_Naa_Pellanta!_(2011_film)|brahmi msn venumadhav vk subbaraju srihari jpr|Ahana Pellanta
Anthaka Mundu Aa Tarvatha|2013|Anthaka_Mundu_Aa_Tarvatha|raoramesh pragathi|Anthaku Mundu Aa Tharuvatha;Anthaka Mundhu Aa Tarvatha;Anthaka Mundhu Aa Taruvatha;Anthaku Mundhu Aa Tharuvatha;Anthaku Mundu Aa Taruvatha
Prematho Raa|2001|Prematho_Raa|venky brahmi kota ali|
Thotti Gang|2002|Thotti_Gang|brahmi sunil msn jpr|
Mugguru|2011|Mugguru|brahmi ali venumadhav|
Snehituda|2009|Snehituda|nani brahmi msn nassar|
Soggadu|2005|Soggadu_(2005_film)|shriya brahmi kota ali sunil msn srikanth subbaraju raghubabu|
Tiger|2015|Tiger_(2015_film)|tanikella nagababu|
Idolle Ramayana|2016|Idolle_Ramayana|prakash raghubabu|
Brother of Bommali|2014|Brother_of_Bommali|brahmi ali vk jpr sreddy|
Budget Padmanabham|2001|Budget_Padmanabham|ravi tanikella msn jagapathi ramya|
Kathi Kantha Rao|2010|Kathi_Kantha_Rao|kota ali venumadhav raghubabu sreddy|
Mee Sreyobhilashi|2007|Mee_Sreyobhilashi|brahmi tanikella ali raghubabu rajendra naresh|
Jadoogadu|2015|Jadoogadu|kota ajay sreddy|
Kabaddi Kabaddi|2003|Kabaddi_Kabaddi_(2003_film)|brahmi tanikella msn jagapathi raghubabu jpr|Kabadi Kabadi
Happy Wedding|2018|Happy_Wedding_(2018_film)|muralis naresh|
Allari|2002|Allari_(film)|kota tanikella|
Mr. Pellikoduku|2013|Mr._Pellikoduku|ali sunil msn|Mister Pellikoduku
Action 3D|2013|Action_3D|brahmi ali sunil msn posani|
Om Shanti|2010|Om_Shanti_(film)|kajal tanikella raghubabu pragathi|
Lakshmi Kalyanam|2007|Lakshmi_Kalyanam_(2007_film)|kajal sayaji ajay raghubabu sreddy|
Bumper Offer|2009|Bumper_Offer|brahmi ali msn venumadhav sayaji jpr|
Rough|2014|Rough_(film)|rakul tanikella msn ajay raghubabu srihari jpr|
Tripura|2015|Tripura_(film)|raoramesh jpr|
Fitting Master|2009|Fitting_Master|ali raoramesh sayaji jpr sreddy|
Athili Sattibabu LKG|2007|Athili_Sattibabu_LKG|brahmi ali sunil msn venumadhav raghubabu sreddy|Athili sathibabu lkg
Nee Sneham|2002|Nee_Sneham|ali ajay|
Pourudu|2008|Pourudu|kajal brahmi kota ali sunil msn nassar subbaraju raghubabu sreddy pragathi|
Andala Ramudu|2006|Andala_Ramudu_(2006_film)|brahmi kota sunil venumadhav|
Sukumarudu|2013|Sukumarudu|tanikella msn raoramesh vk raghubabu jpr|Sukumaarudu
Family Circus|2001|Family_Circus_(2001_film)|brahmi kota tanikella sunil msn jagapathi rajendra|
Chuttalabbai|2016|Chuttalabbai|ali muralis posani raghubabu|
Seema Simham|2002|Seema_Simham|balayya brahmi tanikella msn raoramesh jpr|
Current|2009|Current_(2009_film)|brahmi tanikella vk raghubabu sreddy|
Drona|2009|Drona_(2009_film)|nithiin brahmi sunil venumadhav raghubabu mukesh|
Operation Duryodhana|2007|Operation_Duryodhana_(film)|brahmi msn venumadhav srikanth nagababu|
Pellaina Kothalo|2006|Pellaina_Kothalo|brahmi kota ali sunil msn venumadhav jagapathi|PellinaKottalo
Joru|2014|Joru|brahmi sayaji ajay|
Ela Cheppanu|2003|Ela_Cheppanu|shriya brahmi tanikella sunil|
Mr. Medhavi|2008|Mr._Medhavi|genelia brahmi tanikella msn sonu|
Sher|2015|Sher_(film)|brahmi ali msn raoramesh posani sayaji raghubabu mukesh|
Nenu Student Sir|2023|Nenu_Student_Sir|sunil samuthirakani|
Gemeni|2002|Gemeni_(film)|venky brahmi kota venumadhav posani raghubabu|Gemini
Ayyare|2012|Ayyare|ali msn venumadhav rajendra sreddy|
Athade Oka Sainyam|2004|Athade_Oka_Sainyam|brahmi prakash ali sunil msn jagapathi sreddy|Atade Oka Sainyam
Savitri|2016|Savitri_(2016_film)|muralis posani vk ajay|Savithri
Kalyanram Kathi|2010|Kalyanram_Kathi|brahmi kota venumadhav ramya ajay raghubabu|
Adda|2013|Adda_(2013_film)|kota tanikella venumadhav raghubabu jpr|
Ee Maaya Peremito|2018|Ee_Maaya_Peremito|muralis posani rajendra|
Chanti|2004|Chanti_(2004_film)|ravi msn venumadhav subbaraju raghubabu|
Priyamaina Neeku|2001|Priyamaina_Neeku|tanikella ali venumadhav|
Siddhu from Sikakulam|2008|Siddhu_from_Sikakulam|msn venumadhav jpr|Siddu From Sikakulam
Vaana|2008|Vaana_(film)|sunil msn jayasudha ajay naresh|
Nenu|2004|Nenu_(film)|brahmi kota|
Beeruva|2015|Beeruva|ajay mukesh naresh|
Sapthagiri LLB|2017|Sapthagiri_LLB|kota raghubabu jpr|
Bava Nachadu|2001|Bava_Nachadu|nag tanikella msn|
Patel S. I. R.|2017|Patel_S._I._R.|jagapathi posani subbaraju raghubabu|
Balakrishnudu|2017|Balakrishnudu|kota ramya vk ajay raghubabu sreddy|
Eedu Gold Ehe|2016|Eedu_Gold_Ehe|sunil posani jayasudha vk naresh|
Next Nuvve|2017|Next_Nuvve|posani raghubabu jpr|
143|2004|143_(2004_film)|brahmi ali msn venumadhav sreddy nagababu|
Dhairyam|2005|Dhairyam_(2005_film)|nithiin brahmi kota tanikella ali|
Raksha|2008|Raksha_(2008_film)|jagapathi jayasudha subbaraju|
Bandipotu|2015|Bandipotu_(2015_film)|brahmi tanikella raoramesh posani sayaji|
Kalidasu|2008|Kalidasu|tam tanikella sunil jayasudha ajay subbaraju nagababu|
Tuneega Tuneega|2012|Tuneega_Tuneega|brahmi msn nagababu|
Takkari|2007|Takkari|nithiin brahmi ali venumadhav sayaji raghubabu|
Madatha Kaja|2011|Madatha_Kaja|brahmi ali msn vk subbaraju raghubabu jpr|
Radha Gopalam|2005|Radha_Gopalam|brahmi sunil msn venumadhav srikanth|
Garam|2016|Garam_(film)|brahmi tanikella nassar posani naresh|
Madhumasam|2007|Madhumasam|venumadhav naresh|
Victory|2008|Victory_(2008_film)|nithiin brahmi tanikella ali msn ajay|
Jump Jilani|2014|Jump_Jilani|kota msn venumadhav raoramesh posani raghubabu jpr|
Aadu Magaadra Bujji|2013|Aadu_Magaadra_Bujji|ajay naresh|
Seetayya|2003|Seetayya|brahmi ali msn posani mukesh jpr|
Hero|2008|Hero_(2008_film)|nithiin brahmi kota ali ramya ajay naresh nagababu|
Akasa Veedhilo|2001|Akasa_Veedhilo|nag kota msn rajendra|
Dikkulu Choodaku Ramayya|2014|Dikkulu_Choodaku_Ramayya|ali posani ajay|
Sandade Sandadi|2002|Sandade_Sandadi|brahmi kota ali jagapathi rajendra|
Samanyudu|2006|Samanyudu|msn jagapathi|
Nava Vasantham|2007|Nava_Vasantham|brahmi kota tanikella sunil|
Sambaram|2003|Sambaram|nithiin msn venumadhav|
10th Class Diaries|2022|10th_Class_Diaries|nassar sreddy|
Neeku Nenu Naaku Nuvvu|2003|Neeku_Nenu_Naaku_Nuvvu|shriya brahmi|
Raam|2006|Raam_(2006_film)|nithiin genelia brahmi ali msn venumadhav|
Jaffa|2013|Jaffa_(2013_film)|brahmi ali venumadhav vk raghubabu|
Pravarakhyudu|2009|Pravarakhyudu|brahmi ali sunil jagapathi|
Okkadine|2013|Okkadine|nithya brahmi kota ali msn sreddy nagababu|
Swagatam|2008|Swagatam|anushka ali sunil msn venumadhav jagapathi jpr|Swagatham
Krishnashtami|2016|Krishnashtami|brahmi sunil posani mukesh|
Terror|2016|Terror_(2016_film)|kota nassar srikanth|
Katha|2009|Katha_(2009_film)|genelia prakash raghubabu|
Kurradu|2009|Kurradu|tanikella ali msn pragathi|
Maaro|2011|Maaro_(film)|nithiin kota ali venumadhav raghubabu|
Broker|2010|Broker_(2010_film)|kota srihari|
Ammo Bomma|2001|Ammo_Bomma|tanikella msn rajendra|
Love Today|2004|Love_Today_(2004_film)|tanikella sunil sreddy|
Kalyana Ramudu|2003|Kalyana_Ramudu|sunil msn nassar raghubabu|
Homam|2008|Homam_(film)|msn jagapathi|
Mahanandi|2005|Mahanandi_(film)|anushka kota venumadhav subbaraju srihari|
Ninne Ishtapaddanu|2003|Ninne_Ishtapaddanu|brahmi tanikella ali sunil msn venumadhav|Ninne Istapaddanu
Evadaithe Nakenti|2007|Evadaithe_Nakenti|kota subbaraju raghubabu|
Siva Manasulo Sruthi|2012|Siva_Manasulo_Sruthi|vk subbaraju|Shiva Manasulo Shruti
Visakha Express|2008|Visakha_Express_(film)|kota ali|Vishaka Express
Maa Alludu Very Good|2003|Maa_Alludu_Very_Good|brahmi msn ramya raghubabu rajendra|
Party|2006|Party_(2006_film)|brahmi msn venumadhav|
Classmates|2007|Classmates_(2007_film)|kota tanikella sunil raghubabu|
Gaayam 2|2010|Gaayam_2|kota tanikella jagapathi ajay|
Maro Charitra|2010|Maro_Charitra_(2010_film)|kota naresh|
Aakatayi|2017|Aakatayi|brahmi posani sreddy nagababu|
Sri Sri Sri Raja Vaaru|2025|Sri_Sri_Sri_Raja_Vaaru|raoramesh naresh|
Veedevadu|2017|Veedevadu|vk sreddy|
Thakita Thakita|2010|Thakita_Thakita|nag anushka msn|
Gowri|2004|Gowri_(2004_film)|brahmi tanikella venumadhav raghubabu naresh sreddy|
Tata Birla Madhyalo Laila|2006|Tata_Birla_Madhyalo_Laila|brahmi tanikella ali raghubabu|Birla Tata Madhyalo Laila
Ammayi Kosam|2001|Ammayi_Kosam|ravi prakash ali msn jpr|
Chinnodu|2006|Chinnodu|brahmi ali venumadhav raghubabu|
Siva Rama Raju|2002|Siva_Rama_Raju|brahmi jagapathi|
Abbayitho Ammayi|2016|Abbayitho_Ammayi|brahmi raoramesh pragathi|
Kathalo Rajakumari|2017|Kathalo_Rajakumari|kota tanikella ajay|
Bhalevadivi Basu|2001|Bhalevadivi_Basu|balayya brahmi prakash|
Yuvatha|2008|Yuvatha|brahmi prakash posani sayaji jpr sreddy|
Jayeebhava|2009|Jayeebhava|brahmi ali venumadhav raghubabu mukesh jpr pragathi|Jayibhava
Onamalu|2012|Onamalu|brahmi raghubabu rajendra|
Shankara|2016|Shankara_(2016_film)|msn pragathi|Sankara
Ammayilu Abbayilu|2003|Ammayilu_Abbayilu|msn sonu jpr|
Maya Bazar|2006|Maya_Bazar_(2006_film)|tanikella ali|Maya Bazaar
Yemaindi Ee Vela|2010|Yemaindi_Ee_Vela|msn vk pragathi|
Sneha Geetham|2010|Sneha_Geetham|venumadhav vk|
Gorintaku|2008|Gorintaku_(2008_film)|venumadhav nassar|
Money Money, More Money|2011|Money_Money,_More_Money|brahmi venumadhav subbaraju nagababu|
Sreeram|2002|Sreeram|brahmi tanikella sunil msn|
Mr & Mrs Sailaja Krishnamurthy|2004|Mr_&_Mrs_Sailaja_Krishnamurthy|brahmi tanikella raghubabu|
Raraju|2006|Raraju_(2006_film)|gopi brahmi msn venumadhav jpr|
Swarabhishekam|2004|Swarabhishekam|prakash msn venumadhav srikanth naresh|
Oka Raju Oka Rani|2003|Oka_Raju_Oka_Rani|ravi brahmi tanikella ali sunil msn sreddy|
Sada Mee Sevalo|2005|Sada_Mee_Sevalo|shriya tanikella sunil subbaraju|Sadaa Mee Sevalo
Nee Jathaga Nenundali|2014|Nee_Jathaga_Nenundali|raoramesh posani|
Raaj|2011|Raaj_(film)|brahmi ali ajay sreddy|
Gunde Jhallumandi|2008|Gunde_Jhallumandi|venumadhav ajay jpr sreddy|
Tuntari|2016|Tuntari|ali vk|
Anandamanandamaye|2004|Anandamanandamaye|sunil msn venumadhav jpr|
Mayajalam|2006|Mayajalam|brahmi tanikella ali venumadhav srikanth sayaji|Maayajaalam;Mayajaalam
Lacchimdeviki O Lekkundi|2016|Lacchimdeviki_O_Lekkundi|ajay jpr|
Lahiri Lahiri Lahirilo|2002|Lahiri_Lahiri_Lahirilo|venumadhav jpr|
Kaasi|2004|Kaasi_(2004_film)|brahmi venumadhav|
Jai|2004|Jai_(2004_Telugu_film)|tanikella venumadhav|Jaii
Ishtam|2001|Ishtam_(2001_Telugu_film)|shriya sreddy|
Maa Nanna Chiranjeevi|2010|Maa_Nanna_Chiranjeevi|brahmi ali msn jagapathi jpr|
2 Countries|2017|2_Countries_(2017_film)|sunil naresh sreddy|Two Countries
Tommy|2015|Tommy_(2015_film)|venumadhav raghubabu rajendra|
Devaraya|2012|Devaraya_(film)|msn srikanth jpr|
Tholi Valapu|2001|Tholi_Valapu|gopi ali sunil msn|
Daggaraga Dooranga|2011|Daggaraga_Dooranga|brahmi ajay raghubabu pragathi|Daggaraga Dooramga
Inkosaari|2010|Inkosaari|raoramesh vk|Inkosari
Subhapradam|2010|Subhapradam|kota ramya raghubabu|Shubhapradham;Shubhapradam;Shubapradam;Subapradam
Ego|2018|Ego_(2018_film)|raoramesh posani ajay|
Gopi – Goda Meeda Pilli|2006|Gopi_–_Goda_Meeda_Pilli|brahmi tanikella ali sunil venumadhav jagapathi|Gopi - goda meedha pilli;Gopi - goda medha pilli
Kalavar King|2010|Kalavar_King|ali venumadhav ajay raghubabu pragathi|
Bhagyalakshmi Bumper Draw|2006|Bhagyalakshmi_Bumper_Draw|brahmi tanikella ali msn venumadhav rajendra nagababu|
Hungama|2005|Hungama_(2005_film)|brahmi kota tanikella ali sunil msn venumadhav raghubabu|
Aaduthu Paaduthu|2002|Aaduthu_Paaduthu|brahmi tanikella sunil msn srikanth|
Sri Krishna 2006|2006|Sri_Krishna_2006|brahmi ali venumadhav ramya srikanth|
Veedu Theda|2011|Veedu_Theda|brahmi ali msn venumadhav sayaji raghubabu|
Chammak Challo|2013|Chammak_Challo_(film)|vk sayaji|
Andaru Dongale Dorikite|2004|Andaru_Dongale_Dorikite|brahmi ali msn raghubabu rajendra nagababu|Andalu Dongale Dorikithe;Andaru Dongale Dorikithe
Pedababu|2004|Pedababu|kota sunil jagapathi ajay|
Sontha Vooru|2009|Sontha_Vooru_(2009_film)|tanikella msn jpr|Sontha Ooru
Idi Sangathi|2008|Idi_Sangathi|kota sunil msn|
Aalasyam Amrutam|2010|Aalasyam_Amrutam|ali msn raghubabu|Alasyam Amrutham
Pellaindi Kaani|2007|Pellaindi_Kaani|kota sunil pragathi|
Romeo|2014|Romeo_(2014_film)|ravi ali subbaraju pragathi|
Genius|2012|Genius_(2012_film)|brahmi kota venumadhav jpr nagababu|
O Chinadana|2002|O_Chinadana|brahmi kota tanikella ali srikanth jpr|O Chinnadana
Sakhiya|2004|Sakhiya|ali msn sreddy|
Ranga The Donga|2010|Ranga_The_Donga|ramya srikanth jpr nagababu|Ranga Donga
Godava|2007|Godava|brahmi sunil msn venumadhav sayaji raghubabu jpr nagababu|
Bhimavaram Bullodu|2014|Bhimavaram_Bullodu|tanikella sunil posani sayaji subbaraju raghubabu jpr sreddy|
Yagam|2010|Yagam_(2010_film)|brahmi ali sathyaraj ajay|
Boni|2009|Boni_(film)|tanikella venumadhav naresh jpr|
Nandanavanam 120km|2006|Nandanavanam_120km|kota naresh|
Yuddham|2014|Yuddham_(2014_film)|brahmi kota ali venumadhav raoramesh sayaji srihari|
Oka V Chitram|2006|Oka_V_Chitram|tanikella msn raghubabu sreddy|
Deevinchandi|2001|Deevinchandi|brahmi msn srikanth|
Anumanaspadam|2007|Anumanaspadam|tanikella msn jpr|
London Babulu|2017|London_Babulu|ali muralis|
Adrustam|2002|Adrustam|brahmi prakash msn venumadhav|
Siddham|2009|Siddham_(film)|kota jagapathi subbaraju|Sidham
Adhineta|2009|Adhineta|jagapathi raghubabu|
Pavitra|2013|Pavitra_(2013_film)|shriya tanikella pragathi|
Modati Cinema|2005|Modati_Cinema|brahmi tanikella ali sunil venumadhav raghubabu sreddy|
Boochamma Boochodu|2014|Boochamma_Boochodu|brahmi posani vk sreddy|
Michael Madana Kamaraju|2008|Michael_Madana_Kamaraju|brahmi kota ali sunil venumadhav nassar srikanth sayaji jpr nagababu|
Nagaram|2008|Nagaram_(2008_film)|brahmi ali venumadhav jagapathi srikanth ajay raghubabu jpr|
Bhadrachalam|2001|Bhadrachalam_(film)|brahmi kota msn srihari|
Viyyalavari Kayyalu|2007|Viyyalavari_Kayyalu|brahmi msn venumadhav sayaji raghubabu srihari jpr|
Pallakilo Pellikoothuru|2004|Pallakilo_Pellikoothuru|brahmi tanikella sunil msn venumadhav|
Vijayadasami|2007|Vijayadasami_(film)|brahmi jayasudha sreddy|
Virodhi|2011|Virodhi_(2011_film)|srikanth ajay|
Apparao Driving School|2004|Apparao_Driving_School|brahmi msn raghubabu rajendra jpr|
Chiranjeevulu|2001|Chiranjeevulu_(2001_film)|ravi brahmi tanikella jpr nagababu|
Nuvvante Naakishtam|2005|Nuvvante_Naakishtam|ali msn|
Meelo Evaru Koteeswarudu|2016|Meelo_Evaru_Koteeswarudu_(film)|muralis posani raghubabu jpr|Meelo Evaru Koteswarudu
Satyameva Jayate|2009|Satyameva_Jayate_(2009_film)|brahmi ali sayaji raghubabu|Satyameva Jeyathe
Sriramachandrulu|2003|Sriramachandrulu|brahmi msn venumadhav raghubabu rajendra|
Oka Radha Iddaru Krishnula Pelli|2003|Oka_Radha_Iddaru_Krishnula_Pelli|brahmi tanikella sunil msn srikanth jpr|Oka Radha Iddaru Krishnulua Pelli
Mogudu Pellam O Dongodu|2005|Mogudu_Pellam_O_Dongodu|shriya brahmi|
Aakasa Ramanna|2010|Aakasa_Ramanna|msn venumadhav raoramesh raghubabu sreddy nagababu|
Premaku Swagatam|2002|Premaku_Swagatam|brahmi prakash sunil msn|Premaku Swagatham
Ungarala Rambabu|2017|Ungarala_Rambabu|prakash ali sunil posani vk|
Rojulu Marayi|2016|Rojulu_Marayi_(2016_film)|ali posani|
Bhagyanagara Veedhullo Gammattu|2019|Bhagyanagara_Veedhullo_Gammattu|vk raghubabu sreddy|Bhagyanagara Veedullo Gamattu
Oka Oorilo|2005|Oka_Oorilo|sunil msn naresh|
Bahumati|2007|Bahumati|brahmi kota ali sunil msn|
Dhana 51|2005|Dhana_51|tanikella ali|
Chandrahas|2007|Chandrahas_(film)|brahmi venumadhav|
Intlo Srimathi Veedhilo Kumari|2004|Intlo_Srimathi_Veedhilo_Kumari|brahmi prakash tanikella ali msn venumadhav srikanth|
Evandoi Srivaru|2006|Evandoi_Srivaru|sunil msn venumadhav srikanth|
Kshetram|2011|Kshetram_(film)|brahmi kota tanikella jagapathi posani|
Chukkalanti Ammayi Chakkanaina Abbayi|2013|Chukkalanti_Ammayi_Chakkanaina_Abbayi|brahmi pragathi|
John Apparao 40 Plus|2008|John_Apparao_40_Plus|ali venumadhav sayaji raghubabu jpr|John Appa Rao 40+
Bhookailas|2007|Bhookailas_(2007_film)|brahmi kota tanikella ali sunil msn venumadhav raghubabu jpr|
Seenu Vasanthi Lakshmi|2004|Seenu_Vasanthi_Lakshmi|brahmi prakash ali sunil raghubabu|
Priyathama Neevachata Kusalama|2013|Priyathama_Neevachata_Kusalama|raoramesh pragathi|Priyathama Neevachata Kushalama
Brahmanandam Drama Company|2008|Brahmanandam_Drama_Company|brahmi ali raghubabu|
Taj Mahal|2010|Taj_Mahal_(2010_film)|brahmi kota msn venumadhav nassar raghubabu pragathi|
Sadhyam|2010|Sadhyam|kota tanikella jagapathi pragathi|
Toss|2007|Toss_(2007_film)|ali venumadhav|
Pandem|2005|Pandem|msn jagapathi|
Aa Okkadu|2009|Aa_Okkadu|sunil msn nassar ajay|
Moguds Pellams|2005|Moguds_Pellams|msn raghubabu|
A Aa E Ee|2009|A_Aa_E_Ee_(2009_Telugu_film)|brahmi tanikella ali sunil msn srikanth raghubabu|
Ammayi Bagundi|2004|Ammayi_Bagundi|brahmi ali msn|
Howrah Bridge|2018|Howrah_Bridge_(2018_film)|ali raoramesh posani ajay|
Kuberulu|2008|Kuberulu|ali msn raghubabu|
Anveshana|2002|Anveshana_(2002_film)|ravi raghubabu|
Deepavali|2008|Deepavali_(2008_film)|brahmi ali subbaraju|
Chandi|2013|Chandi_(film)|brahmi ali msn posani nagababu|
Dham|2003|Dham_(film)|brahmi ali venumadhav jagapathi|
Orey Pandu|2005|Orey_Pandu|brahmi kota venumadhav sayaji naresh|
Kalavaramaye Madilo|2009|Kalavaramaye_Madilo|tanikella pragathi|
Veedhi|2006|Veedhi|brahmi msn|
Aadanthe Ado Type|2003|Aadanthe_Ado_Type|brahmi ali msn|
Bhadradri Ramudu|2004|Bhadradri_Ramudu|ali venumadhav posani|
Yamaho Yama|2012|Yamaho_Yama|msn srihari|
Sri Mahalakshmi|2007|Sri_Mahalakshmi|tanikella venumadhav sayaji ajay subbaraju raghubabu srihari|
Bangaru Babu|2009|Bangaru_Babu_(2009_film)|msn jagapathi sonu jayasudha sayaji jpr|
Brahmastram|2006|Brahmastram|brahmi kota msn venumadhav jagapathi raghubabu|Brahmasthram
Juniors|2003|Juniors_(film)|prakash tanikella|
Aadi Lakshmi|2006|Aadi_Lakshmi|ali srikanth raghubabu|
Lucky|2012|Lucky_(2012_Telugu_film)|brahmi ali jayasudha srikanth raghubabu|
Aayudham|2003|Aayudham_(2003_film)|brahmi ali venumadhav jpr|
Vijayam|2003|Vijayam|brahmi sunil sreddy|
Coffee with a Killer|2025|Coffee_with_a_Killer|raghubabu sreddy|
Maisamma IPS|2007|Maisamma_IPS|msn sayaji raghubabu|
Manorama|2009|Manorama_(film)|ali msn|
Neetho|2002|Neetho_(2002_film)|brahmi prakash tanikella sunil|
Nenem Chinna Pillana|2013|Nenem_Chinna_Pillana|ali venumadhav raghubabu jpr|
Keratam|2011|Keratam|rakul venumadhav|
Andagadu|2005|Andagadu|msn venumadhav rajendra|
Abbai Class Ammai Mass|2013|Abbai_Class_Ammai_Mass|ali vk sreddy|
Dalam|2013|Dalam|nassar ajay subbaraju pragathi|
Pilisthe Palukutha|2003|Pilisthe_Palukutha|sunil msn|Piliste Palukutha
Santhi Sandesam|2004|Santhi_Sandesam|kota jpr|Shanti Sandesham
Naa Style Veru|2009|Naa_Style_Veru|brahmi ali venumadhav raghubabu|
Oka Pellam Muddu Rendo Pellam Vaddu|2004|Oka_Pellam_Muddu_Rendo_Pellam_Vaddu|brahmi tanikella sunil venumadhav rajendra|
Punnami Naagu|2009|Punnami_Naagu_(2009_film)|msn sreddy|
Premabhishekam|2008|Premabhishekam_(2008_film)|brahmi ali sunil msn venumadhav srihari jpr sreddy nagababu|
Abhimanyu|2003|Abhimanyu_(2003_film)|ali venumadhav|
Vidyardhi|2004|Vidyardhi|brahmi prakash tanikella|
Iddaru Attala Muddula Alludu|2006|Iddaru_Attala_Muddula_Alludu|venumadhav rajendra|
Ninu Choodaka Nenundalenu|2002|Ninu_Choodaka_Nenundalenu|ali msn venumadhav|
Disco|2012|Disco_(2012_film)|ali msn raghubabu|
Manasu Maata Vinadhu|2005|Manasu_Maata_Vinadhu|tanikella venumadhav nagababu|Manasu Maata Vinadu
Naalo Unna Prema|2001|Naalo_Unna_Prema|msn jagapathi|
Nandeeswarudu|2012|Nandeeswarudu|jagapathi ajay|Nandeeshwarudu
Veduka|2007|Veduka|msn naresh|
Youth|2001|Youth_(2005_film)|tanikella msn|
Poramboku|2007|Poramboku|brahmi ali msn venumadhav raghubabu|
Maa Ayana Chanti Pilladu|2008|Maa_Ayana_Chanti_Pilladu|venumadhav subbaraju|
Operation Duryodhana 2|2013|Operation_Duryodhana_2|kota jagapathi raoramesh posani|
Chattam|2011|Chattam|brahmi msn venumadhav jagapathi raoramesh muralis sayaji raghubabu|
Dost|2004|Dost_(2004_film)|brahmi tanikella ali msn venumadhav raghubabu|
Jagapati|2005|Jagapati|tanikella msn jagapathi subbaraju raghubabu|
Oollo Pelliki Kukkala Hadavidi|2018|Oollo_Pelliki_Kukkala_Hadavidi|brahmi ali venumadhav rajendra|
Premikulu|2005|Premikulu|brahmi venumadhav|
Okkade|2005|Okkade|mukesh srihari jpr nagababu|
Saradaga Ammayitho|2013|Saradaga_Ammayitho|ali msn sreddy|Saradaga Ammayilatho
Charminar|2003|Charminar_(2003_film)|prakash raghubabu|
Friends|2002|Friends_(2002_film)|brahmi tanikella ali msn naresh|
Gajibiji|2008|Gajibiji|brahmi kota ali msn venumadhav raghubabu|
Gundamma Gaari Manavadu|2007|Gundamma_Gaari_Manavadu|kota tanikella ali venumadhav|
Noothilo Kappalu|2015|Noothilo_Kappalu|rajendra jpr|
Nee Sukhame Ne Koruthunna|2008|Nee_Sukhame_Ne_Koruthunna|brahmi kota ali msn raghubabu|Nee Sukhame Ne Korukunna
Nuvve.. Nuvve...|2002|Nuvve.._Nuvve...|shriya prakash tanikella sunil msn pragathi|
Pandu|2005|Pandu_(2005_film)|msn venumadhav jagapathi sayaji raghubabu|
Indian Beauty|2006|Indian_Beauty|brahmi tanikella|
Seenugadu Chiranjeevi Fan|2005|Seenugadu_Chiranjeevi_Fan|kota msn venumadhav nagababu|
Pagale Vennela|2007|Pagale_Vennela|brahmi tanikella sunil msn venumadhav raghubabu jpr|
Naayudamma|2006|Naayudamma|msn sayaji|
Snehamante Idera|2001|Snehamante_Idera|nag brahmi tanikella ali venumadhav jpr|
Somberi|2008|Somberi|tanikella ali msn jpr sreddy|
Pitta Kathalu|2021|Pitta_Kathalu|shruti jagapathi pragathi|
Ammaye Navvithe|2001|Ammaye_Navvithe|brahmi msn jayasudha rajendra|
Ninnu Kalisaka|2009|Ninnu_Kalisaka|msn jagapathi|
Bhale Mogudu Bhale Pellam|2011|Bhale_Mogudu_Bhale_Pellam|raghubabu rajendra naresh|
Babloo|2011|Babloo|msn venumadhav raoramesh raghubabu|
Thiru Ranga|2007|Thiru_Ranga|sunil nassar jpr|
Galata|2014|Galata_(film)|ali nagababu|
Jabili|2001|Jabili|brahmi tanikella msn|Jaabili
Chandravamsam|2002|Chandravamsam|tanikella venumadhav naresh|
Where Is Vidya Balan|2015|Where_Is_Vidya_Balan|raoramesh jpr|
`;
const words = (s) => (s || '').split(' ').filter(Boolean);
export const MOVIES = text.trim().split('\n').map((line) => {
  const [title, year, wiki, cast, aliases, vote] = line.split('|');
  return {
    title, year: Number(year), wiki,
    cast: words(cast),
    aliases: (aliases || '').split(';').filter(Boolean),
    vote: words(vote),
  };
});
