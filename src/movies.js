// Each row: title | year | English Wikipedia page | cast ids | other spellings | cast to put to a table vote
// Cast ids were taken from the Cast section of the named Wikipedia page (December 2026).
// The last column holds people the page lists whose part is a narration, archive footage, or unclear.
const text = `
Dookudu|2011|Dookudu|mahesh sam prakash sonu brahmi msn nassar sayaji kota tanikella pragathi vk nagababu subbaraju sreddy ajay|
Manam|2014|Manam_(film)|nag chay sam shriya brahmi ali msn jpr posani sreddy|
Baahubali: The Beginning|2015|Baahubali:_The_Beginning|prabhas rana anushka tam nassar sathyaraj ramya tanikella|Baahubali;Bahubali;Baahubali 1;Bahubali 1
Baahubali 2: The Conclusion|2017|Baahubali_2:_The_Conclusion|prabhas rana anushka tam ramya nassar sathyaraj subbaraju|Baahubali 2;Bahubali 2
RRR|2022|RRR|ntr charan shriya samuthirakani|Roudram Ranam Rudhiram
Magadheera|2009|Magadheera|charan kajal srihari sunil raoramesh brahmi chiru|
Attarintiki Daredi|2013|Attarintiki_Daredi|pk sam brahmi raoramesh kota ali msn mukesh pragathi posani raghubabu sreddy|Atharintiki Daredi
Pokiri|2006|Pokiri|mahesh ileana prakash nassar sayaji brahmi ali venumadhav subbaraju ajay|
Athadu|2005|Athadu|mahesh trisha prakash sonu sayaji kota nassar sunil ajay brahmi tanikella posani msn jpr|
Khaleja|2010|Khaleja|mahesh anushka prakash sunil brahmi ali subbaraju kota tanikella raoramesh raghubabu|Mahesh Khaleja
Seethamma Vakitlo Sirimalle Chettu|2013|Seethamma_Vakitlo_Sirimalle_Chettu|venky mahesh sam prakash jayasudha raoramesh kota tanikella venumadhav sreddy|SVSC|brahmi
Srimanthudu|2015|Srimanthudu|mahesh shruti jagapathi rajendra ali subbaraju mukesh vk|Srimantudu
Sarileru Neekevvaru|2020|Sarileru_Neekevvaru|mahesh rashmika prakash rajendra raoramesh muralis posani tanikella jpr ajay raghubabu subbaraju vk tam|
Guntur Kaaram|2024|Guntur_Kaaram|mahesh ramya prakash jagapathi sunil raoramesh muralis sreeleela ajay vk raghubabu|Guntur Karam
Gabbar Singh|2012|Gabbar_Singh_(film)|pk shruti ajay kota raoramesh brahmi ali jpr tanikella|
Bheemla Nayak|2022|Bheemla_Nayak|pk rana nithya samuthirakani raoramesh muralis raghubabu tanikella brahmi sunil|Bhimla Nayak
Pushpa: The Rise|2021|Pushpa:_The_Rise|bunny rashmika raoramesh sunil ajay sam|Pushpa;Pushpa 1
Pushpa 2: The Rule|2024|Pushpa_2:_The_Rule|bunny rashmika jagapathi sunil raoramesh ajay sreeleela|Pushpa 2
Ala Vaikunthapurramuloo|2020|Ala_Vaikunthapurramuloo|bunny pooja muralis samuthirakani sunil rajendra vk ajay tanikella brahmi|AVPL;Ala Vaikuntapuramulo;Ala Vaikunthapurramlo
Race Gurram|2014|Race_Gurram|bunny shruti mukesh prakash brahmi ali msn posani jpr pragathi tanikella kota sayaji sreddy raghubabu|
Julayi|2012|Julayi|bunny ileana sonu rajendra raoramesh kota tanikella msn brahmi pragathi posani vk raghubabu ali|Julai|prakash
S/O Satyamurthy|2015|S/O_Satyamurthy|bunny sam nithya prakash rajendra raoramesh kota vk ali brahmi msn|Son of Satyamurthy
Sarrainodu|2016|Sarrainodu|bunny srikanth rakul brahmi jpr|
Arya 2|2009|Arya_2|bunny kajal mukesh ajay brahmi sayaji venumadhav sreddy|Aarya 2
Vedam|2010|Vedam_(film)|bunny anushka brahmi posani raghubabu|
Rudhramadevi|2015|Rudhramadevi_(film)|anushka bunny rana nithya prakash ajay jpr venumadhav vk|Rudramadevi
Mirchi|2013|Mirchi_(film)|prabhas anushka sathyaraj brahmi subbaraju raghubabu ajay sreddy|
Darling|2010|Darling_(2010_film)|prabhas kajal mukesh kota msn sreddy|
Chatrapathi|2005|Chatrapathi_(2005_film)|prabhas shriya kota ajay venumadhav jpr sreddy|Chathrapathi
Varsham|2004|Varsham_(2004_film)|prabhas gopi trisha mukesh sayaji prakash brahmi sunil ajay venumadhav jpr msn raghubabu||ramya
Billa|2009|Billa_(2009_film)|prabhas anushka ali subbaraju jayasudha|
Kalki 2898 AD|2024|Kalki_2898_AD|prabhas brahmi rajendra keerthy vd|Kalki
Bujjigadu|2008|Bujjigadu|prabhas mohanbabu trisha kota subbaraju ajay msn ali sunil jpr pragathi|
Khaidi No. 150|2017|Khaidi_No._150|chiru kajal brahmi ali posani nassar nagababu jpr raghubabu charan|Khaidi 150;Khaidi Number 150
Sye Raa Narasimha Reddy|2019|Sye_Raa_Narasimha_Reddy|chiru jagapathi nayan tam nassar tanikella mukesh raghubabu anushka|Syeraa;Sye Raa;Saira Narasimha Reddy|pk
Waltair Veerayya|2023|Waltair_Veerayya|chiru ravi shruti prakash rajendra nassar subbaraju vk sreddy raghubabu sathyaraj|Valtheru Veerayya
Godfather|2022|Godfather_(2022_film)|chiru nayan muralis samuthirakani sunil sayaji pragathi|God Father
Tagore|2003|Tagore_(film)|chiru shriya prakash sayaji sunil msn kota venumadhav|Tagur
Stalin|2006|Stalin_(2006_film)|chiru trisha prakash brahmi mukesh sunil subbaraju anushka|
Simha|2010|Simha_(film)|balayya nayan brahmi kota venumadhav|
Legend|2014|Legend_(2014_film)|balayya jagapathi brahmi jpr ajay raoramesh|
Akhanda|2021|Akhanda|balayya jagapathi srikanth subbaraju|
Veera Simha Reddy|2023|Veera_Simha_Reddy|balayya shruti muralis raghubabu brahmi ali|Veerasimha Reddy
Bhagavanth Kesari|2023|Bhagavanth_Kesari|balayya kajal sreeleela subbaraju raghubabu|Bhagwant Kesari
Sri Rama Rajyam|2011|Sri_Rama_Rajyam|balayya nayan srikanth|Sriramarajyam
Oopiri|2016|Oopiri|nag tam jayasudha prakash ali tanikella shriya anushka|
Bangarraju|2022|Bangarraju|nag chay ramya raoramesh vk nagababu|
King|2008|King_(2008_film)|nag trisha srihari brahmi sunil jpr sayaji msn ajay venumadhav sreddy genelia anushka|
Don|2007|Don_(2007_film)|nag anushka kota nassar|
Gopala Gopala|2015|Gopala_Gopala_(2015_film)|venky pk shriya posani brahmi muralis raghubabu vk ali|
F2: Fun and Frustration|2019|F2:_Fun_and_Frustration|venky varun tam rajendra prakash nassar vk raghubabu subbaraju sreddy pragathi|F2
Nuvvu Naaku Nachav|2001|Nuvvu_Naaku_Nachav|venky prakash tanikella brahmi msn sunil|Nuvvu Naku Nachav
Lakshmi|2006|Lakshmi_(2006_film)|venky nayan sayaji brahmi sunil venumadhav|Laxmi
Venky Mama|2019|Venky_Mama|venky chay prakash nassar raoramesh raghubabu|
Baadshah|2013|Baadshah_(2013_film)|ntr kajal brahmi nagababu sayaji nassar mukesh jpr vk tanikella pragathi msn ajay|Badshah|mahesh
Brindavanam|2010|Brindavanam_(2010_film)|ntr kajal sam prakash srihari kota mukesh pragathi ajay tanikella brahmi venumadhav raghubabu|Brindaavanam
Aravinda Sametha Veera Raghava|2018|Aravinda_Sametha_Veera_Raghava|ntr pooja jagapathi nagababu sunil raoramesh naresh sreddy|Aravinda Sametha
Janatha Garage|2016|Janatha_Garage|ntr sam nithya ajay raoramesh raghubabu vk kajal|Janata Garage
Temper|2015|Temper_(film)|ntr kajal prakash posani subbaraju kota ali raoramesh tanikella jpr vk raghubabu|
Nannaku Prematho|2016|Nannaku_Prematho|ntr jagapathi rajendra rakul vk|Nannaku Premato
Yamadonga|2007|Yamadonga|ntr mohanbabu ali brahmi jpr raghubabu naresh msn|
Adhurs|2010|Adhurs|ntr nayan brahmi nassar tanikella sayaji msn raghubabu|Adurs
Rangasthalam|2018|Rangasthalam|charan sam jagapathi naresh prakash pooja|
Dhruva|2016|Dhruva_(2016_film)|charan rakul posani sayaji nassar|
Yevadu|2014|Yevadu|charan bunny shruti kajal jayasudha ajay muralis kota brahmi vk subbaraju|Evadu
Naayak|2013|Naayak|charan kajal brahmi jpr posani kota msn raghubabu venumadhav tanikella|Nayak
Govindudu Andarivadele|2014|Govindudu_Andarivadele|charan kajal srikanth prakash jayasudha vk raoramesh kota brahmi raghubabu posani pragathi msn|Govindudu Andari Vadele
Vikramarkudu|2006|Vikramarkudu|ravi anushka brahmi ajay raghubabu jpr prakash|
Kick|2009|Kick_(2009_film)|ravi ileana brahmi jpr ali sayaji venumadhav kota raghubabu raoramesh|
Krishna|2008|Krishna_(2008_film)|ravi trisha brahmi sunil raghubabu sayaji kota jpr tanikella venumadhav msn|
Krack|2021|Krack_(film)|ravi shruti samuthirakani ali posani muralis raghubabu|Crack|venky
Dhamaka|2022|Dhamaka_(2022_film)|ravi sreeleela tanikella raoramesh ali brahmi raghubabu|
Eega|2012|Eega|nani sam sreddy|
Middle Class Abbayi|2017|Middle_Class_Abbayi|nani saipallavi naresh posani vk|MCA
Shyam Singha Roy|2021|Shyam_Singha_Roy|nani saipallavi muralis|
Dasara|2023|Dasara_(film)|nani keerthy samuthirakani raghubabu|
Mahanati|2018|Mahanati|keerthy sam vd rajendra mohanbabu prakash chay tanikella naresh||charan
Geetha Govindam|2018|Geetha_Govindam|vd rashmika subbaraju vk nagababu nithya|Geeta Govindam
Kushi|2023|Kushi_(2023_film)|vd sam muralis brahmi vk ali|Khushi 2023
Majili|2019|Majili|chay sam subbaraju raoramesh posani|
Tadakha|2013|Tadakha|chay tam sunil brahmi vk jpr raghubabu sreddy nagababu|
100% Love|2011|100%_Love_(2011_film)|chay tam naresh msn|100 Percent Love;Hundred Percent Love
Ready|2008|Ready_(2008_film)|ram genelia nassar tanikella brahmi sunil kota jpr pragathi sreddy msn nagababu tam|
Nenu Sailaja|2016|Nenu_Sailaja|ram keerthy sathyaraj naresh pragathi kajal|Nenu Shailaja
Loukyam|2014|Loukyam|gopi rakul brahmi mukesh pragathi posani raghubabu|
Goutham Nanda|2017|Goutham_Nanda|gopi mukesh ajay vk tanikella jpr|Gautham Nanda
A Aa|2016|A_Aa|sam nithiin naresh raoramesh sreddy ajay posani raghubabu|Aa Aa
Bheeshma|2020|Bheeshma_(2020_film)|nithiin rashmika vk ajay naresh raghubabu|Bhishma
Fidaa|2017|Fidaa|varun saipallavi|Fida
Loafer|2015|Loafer_(2015_film)|varun posani brahmi mukesh ali|
Bommarillu|2006|Bommarillu|genelia prakash jayasudha kota sunil brahmi tanikella|
Mr. Perfect|2011|Mr._Perfect_(film)|prabhas kajal nassar prakash brahmi raghubabu sayaji pragathi|Mister Perfect
Virata Parvam|2022|Virata_Parvam|saipallavi rana|
Agnyaathavaasi|2018|Agnyaathavaasi|pk keerthy ajay raoramesh muralis tanikella vk raghubabu sreddy kota venky|Agnathavasi;Agnyathavasi
Bro|2023|Bro_(2023_film)|pk brahmi subbaraju vk tanikella sreddy samuthirakani|
Saaho|2019|Saaho|prabhas vk muralis tanikella|Saho
Radhe Shyam|2022|Radhe_Shyam|prabhas pooja sathyaraj muralis jagapathi|
Nuvvostanante Nenoddantana|2005|Nuvvostanante_Nenoddantana|srihari trisha prakash sunil tanikella jpr ajay raghubabu|NVNO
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
