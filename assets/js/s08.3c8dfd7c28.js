
/* Shield Assistant — fully client-side tool finder.
   No network calls, nothing is stored: the chat lives only in this panel
   and disappears on refresh or when the user presses Clear. */
(function(){
"use strict";
var fab=document.getElementById("chatFab"),panel=document.getElementById("chatPanel"),
    log=document.getElementById("chatLog"),form=document.getElementById("chatForm"),
    input=document.getElementById("chatInput"),closeBtn=document.getElementById("chatClose"),
    clearBtn=document.getElementById("chatClear"),chips=document.getElementById("chatChips"),
    headAvatar=document.getElementById("chatAvatar"),statusEl=document.getElementById("chatStatus"),
    head=document.getElementById("chatHead");
if(!fab||!panel||!log||!form||!input)return;
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
var greeted=false,busy=false;

/* All 181 tools: target id, name, one-line description, search words/synonyms */
var TOOLS=[
["link-checker","Scam Link Checker","Paste a suspicious link and see how risky it is, and why.","scam link fake link phishing url link safe check link suspicious link fraud link whatsapp link sms link link checker malicious link dangerous link link kholna"],
["website-score","Website Safety Check","Get an overall security score for a whole website before you pay on it.","website safe site safe check website website score shop safe online shopping trust website genuine website real website fake website website checker domain safe"],
["pdf-compress-tool","PDF Compressor","Make a PDF smaller — even under 100 KB, 200 KB or 1 MB for form uploads.","pdf compress compress pdf pdf compressor reduce pdf size pdf size kam pdf chota shrink pdf under 100kb 200kb 500kb 1mb form pdf upload pdf size"],
["pdf-editor-tool","PDF Editor","Rotate, reorder, delete or duplicate PDF pages, add text and page numbers.","pdf editor edit pdf pdf edit rotate pdf page delete pdf page reorder pages add text to pdf page numbers pdf sign pdf page edit"],
["image-tool","Photo Size Compressor","Shrink a photo to 20 KB, 50 KB or 100 KB for form uploads — many photos at once.","photo compress image compress compress image photo size compressor reduce photo size image size photo size kb 20kb 50kb 100kb signature photo resize image smaller photo photo chota photo size kam"],
["message-checker","Phishing Message Checker","Check whether an SMS or WhatsApp message is fraud or genuine.","phishing message sms whatsapp message fraud message fake message otp kyc message checker scam message bank message message safe"],
["password","Password Checker + Generator","See how strong your password is, and create a new strong one.","password strong strong password generate password password generator new password password strength weak password create password password banana"],
["password-breach","Password Breach Checker","Has this password leaked in a known data breach? Check it privately.","password leaked leak breach hacked password pwned compromised data breach password leak have i been pwned account hacked password chori"],
["upi-checker","QR / UPI Fraud Checker","Verify the payee and amount before scanning a QR code or paying by UPI.","upi fraud upi qr fraud scan qr qr scam fake qr payment fraud upi check verify upi payee gpay phonepe paytm fraud upi id check"],
["qr-scanner-tool","Safe QR Scanner","Scan any QR code with your camera or a photo and see what is inside before anything opens.","qr scanner scan qr qr code scan safe qr scanner camera scan qr code reader qr fraud fake qr qr scan karo payment qr scan upi qr scanner scan code"],
["dev-tools","Hash Generator","Create SHA-256 and other hashes from any text.","hash generator sha256 sha512 md5 sha1 hash text generate hash"],
["dev-tools","JWT Decoder","Decode a JWT token and read its header and payload.","jwt decoder jwt token decode token json web token"],
["dev-tools","Base64 Encode / Decode","Encode text to Base64, or decode Base64 back to text.","base64 encode decode base64 text b64"],
["json-tool","JSON Formatter & Validator","Format, beautify and minify JSON, with the exact error location.","json formatter format json validate json minify json beautify json json error pretty json"],
["regex-tool","Regex Tester","Test a regular expression with matches highlighted.","regex regular expression pattern match regex tester"],
["uuid-tool","UUID Generator","Generate up to 100 UUID v4 values at once.","uuid guid generate uuid unique id"],
["timestamp-tool","Unix Timestamp Converter","Convert epoch time to date in IST, UTC and local time.","timestamp epoch unix time convert date to timestamp epoch converter"],
["url-tool","URL Encoder + Query Parser","Encode or decode URLs and see query parameters in a table.","url encode url decode query string query params url parser percent encoding"],
["csv-tool","CSV ↔ JSON Converter","Convert CSV to JSON and JSON to CSV, with download.","csv to json json to csv csv converter excel to json"],
["diff-tool","Text Diff Checker","See what changed between two texts, line by line.","diff compare text difference text diff two texts compare"],
["text-tool","Text Toolkit","Change case, make slugs and count words and characters.","text case uppercase lowercase camel case snake case slug word counter count words character count title case"],
["cron-tool","Cron Expression Explainer","Understand a cron schedule and see its next 5 run times.","cron schedule cron expression crontab next run job schedule"],
["subnet-tool","IPv4 Subnet / CIDR Calculator","Network, broadcast and host range for any IP and CIDR.","subnet cidr ip address ipv4 network broadcast hosts subnet calculator ip calculator"],
["chmod-tool","Chmod Calculator","Understand Linux permissions like 755 and build the chmod command.","chmod permission linux 755 777 rwx file permission"],
["http-tool","HTTP Status Codes","Search what 404, 500, 301 and every other code means.","http status code 404 500 301 error code status codes"],
["gst-tool","GST Calculator","Add or extract GST, with CGST, SGST and IGST split.","gst tax calculator cgst sgst igst gst calculate gst add gst remove india tax"],
["invoice-tool","Invoice Generator","Create a company invoice and print or download it.","invoice bill generator make invoice company bill gst invoice billing"],
["qr-tool","QR Code Generator","Create QR codes for text, links or UPI payments.","qr code generator make qr create qr generate qr qr banana upi qr code payment qr"],
["color-tool","Color Converter & Contrast","Convert HEX, RGB and HSL, and check WCAG contrast.","color colour hex rgb hsl contrast wcag color picker color code"],
["img-convert-tool","Image Converter","Convert PNG, JPG and WebP images — many at once.","image converter png to jpg jpg to png webp convert photo format change png jpg convert image format"],
["svg-tool","SVG to PNG / JPG","Turn SVG logos and icons into PNG or JPG at any size.","svg to png svg converter svg logo icon convert"],
["images-pdf-tool","Images to PDF","Combine photos into one PDF, in your order.","images to pdf jpg to pdf photo to pdf make pdf from photos combine photos pdf"],
["pdf-merge-tool","PDF Merge","Join multiple PDF files into one file.","pdf merge merge pdf combine pdf join pdf pdf jodna"],
["pdf-split-tool","PDF Split","Extract pages like 1-3,5 from a PDF into a new PDF.","pdf split split pdf extract pages separate pdf pages nikalna"],
["text-pdf-tool","Text to PDF","Paste text and download a clean A4 PDF.","text to pdf make pdf from text notes to pdf letter pdf"],
["file-b64-tool","File ↔ Base64","Encode any file to Base64, or decode Base64 back to a file.","file to base64 base64 to file file base64 encode file"],
["checksum-tool","File Checksum","SHA-256 and SHA-512 of any file, with compare.","checksum file hash verify file sha256 file integrity download verify"],
["json-xml-tool","JSON ↔ XML Converter","Convert between JSON and XML, both ways.","json to xml xml to json xml converter"],
["json-yaml-tool","JSON ↔ YAML Converter","Convert config files between JSON and YAML.","json to yaml yaml to json yaml converter config docker kubernetes"],
["md-tool","Markdown ↔ HTML Converter","Markdown with live preview, or HTML back to Markdown.","markdown md to html html to markdown markdown preview"],
["subtitle-tool","SRT ↔ VTT Subtitles","Convert subtitle files for video players.","srt vtt subtitle captions subtitle converter"],
["audio-tool","Audio to WAV Converter","Convert MP3, OGG and M4A audio to WAV.","audio to wav mp3 to wav audio converter convert audio song convert"],
["zip-create-tool","ZIP Creator","Pack files into a ZIP archive.","zip creator make zip create zip compress files zip banana archive files"],
["zip-extract-tool","ZIP Extractor","Open a ZIP file and download the files inside it.","unzip zip extract open zip extract zip zip kholna unzip files"],
["metadata-tool","Metadata Remover","Strip EXIF and location data from photos before sharing.","metadata exif remove location photo privacy gps remove photo data"],
["emi-tool","EMI Calculator","Monthly loan EMI, total interest and total payment.","emi calculator loan emi home loan car loan monthly installment loan interest bank loan"],
["sip-tool","SIP Calculator","See how a monthly SIP can grow over the years.","sip calculator mutual fund sip monthly investment sip return wealth grow money invest"],
["percent-tool","Percentage Calculator","Percent of a number, what percent, and percent change.","percentage calculator percent calculator percent of marks percentage change"],
["unit-tool","Unit Converter","Length, weight, temperature and speed conversions.","unit converter convert km to miles kg to pounds celsius fahrenheit length weight temperature speed convert units"],
["age-tool","Age Calculator","Exact age in years, months and days from date of birth.","age calculator date of birth dob how old age from dob birthday age"],
["bmi-tool","BMI Calculator","Body Mass Index and the healthy weight range for your height.","bmi calculator body mass index weight height healthy weight"],
["datediff-tool","Date Difference Calculator","Days, weeks and years-months-days between two dates.","date difference days between dates how many days date calculator duration"],
["discount-tool","Discount Calculator","Final price after discount and extra coupon offers.","discount calculator sale price percent off coupon offer price final price"],
["split-tool","Split Bill Calculator","Split a bill with tip equally between friends.","split bill bill split restaurant bill tip per person share bill friends"],
["pomodoro-tool","Pomodoro Timer","Focus and break timer for study and deep work.","pomodoro timer focus timer study timer 25 minutes productivity timer"],
["picker-tool","Random Picker","Pick a random name or winner from your list.","random picker name picker lucky draw winner pick random choose name"],
["numwords-tool","Number to Words","Write any number in words — Indian lakh/crore system.","number to words number in words lakh crore spelling amount in words"],
["cheque-tool","Amount in Words (Cheque)","Cheque-ready amount in words with rupees and paise.","cheque amount in words amount in words cheque check rupees only paise"],
["crop-tool","Image Cropper","Crop a photo with aspect presets, in your browser.","crop image image cropper crop photo cut photo crop picture"],
["rotate-tool","Image Rotator / Flipper","Rotate or flip a photo and download the result.","rotate image flip image rotate photo flip photo mirror image sideways photo"],
["watermark-tool","Add Text / Watermark","Put your name or watermark text on any photo.","watermark add text to image watermark photo name on photo logo on image"],
["meme-tool","Meme Generator","Add bold top and bottom text to make a meme.","meme generator make meme meme text funny image top bottom text"],
["favicon-tool","Favicon Generator","Turn an image into favicon PNGs and a .ico file.","favicon generator favicon ico website icon make favicon"],
["palette-tool","Color Palette Extractor","Pull the main colors out of any image as hex codes.","color palette extract colors from image palette hex colors dominant color"],
["pdf-images-tool","PDF to Images","Turn every PDF page into a JPG or PNG image.","pdf to images pdf to jpg pdf to png pdf pages to image convert pdf page image"],
["pdf-pages-tool","PDF Page Counter + Rotate","Count PDF pages and rotate pages the right way up.","pdf page count count pdf pages rotate pdf rotate pdf pages pdf pages kitne"],
["pdf-numbers-tool","Add Page Numbers to PDF","Stamp page numbers on every page of a PDF.","add page numbers pdf page numbers numbering pdf footer page number"],
["fancy-tool","Fancy Text Generator","Stylish Unicode text for bios, captions and usernames.","fancy text stylish text instagram bio font fancy font stylish name"],
["hashtag-tool","Hashtag Generator","Turn your topic words into ready-to-paste hashtags.","hashtag generator hashtags instagram tags hashtag for reel"],
["caption-tool","Caption Formatter","Keep blank lines in Instagram captions, neatly spaced.","caption formatter line breaks instagram caption spacing blank line caption"],
["social-resize-tool","Social Image Resizer","Exact sizes for IG post/story, X post and YouTube thumbnail.","social image resizer instagram size story size youtube thumbnail size x post size resize for instagram"],
["passphrase-tool","Passphrase Generator","Strong passwords made of random words you can remember.","passphrase generator memorable password word password diceware passphrase"],
["encrypt-tool","Encrypt / Decrypt Text","Lock text with a password using AES-GCM encryption.","encrypt text decrypt text aes secret message lock text password protect text"],
["pin-tool","PIN Generator","Generate random 4–12 digit PINs securely.","pin generator random pin 4 digit pin generate pin"],
["sql-tool","SQL Formatter","Clean up SQL queries with keywords and line breaks.","sql formatter format sql sql query beautify sql"],
["lorem-tool","Lorem Ipsum Generator","Dummy placeholder text — paragraphs, sentences or words.","lorem ipsum dummy text placeholder text lorem generator"],
["morse-tool","Morse Code Translator","Text to Morse code and Morse back to text.","morse code morse translator dots dashes morse decode"],
["roman-tool","Roman Numeral Converter","Numbers to Roman numerals and back (1–3999).","roman numeral roman numbers convert roman"],
["margin-tool","Profit Margin Calculator","Profit, margin percent and markup on any product.","profit margin margin calculator markup profit calculator selling price profit"],
["receipt-tool","Receipt Generator","Make a clean shop receipt and download or copy it.","receipt generator make receipt shop bill receipt customer receipt"],
["compound-interest-tool", "Compound Interest Calculator", "Growth of a lump sum with compounding.", "compound interest calculator investment growth principal rate years compounding"],
["simple-interest-tool", "Simple Interest Calculator", "Interest on a principal for a fixed time.", "simple interest calculator principal rate time loan interest"],
["cagr-tool", "CAGR Calculator", "Annual growth rate between start and end value.", "cagr calculator compound annual growth rate investment return"],
["loan-calculator-tool", "Loan Calculator", "Payment, total interest and payoff with extra payments.", "loan calculator monthly payment total interest extra payment payoff"],
["inflation-tool", "Inflation Calculator", "Future cost and buying power after inflation.", "inflation calculator future value purchasing power price rise"],
["savings-goal-tool", "Savings Goal Calculator", "Monthly saving needed to reach a target.", "savings goal calculator monthly saving target goal plan"],
["tip-calculator-tool", "Tip Calculator", "Tip amount and total, split between people.", "tip calculator restaurant tip split bill per person"],
["ratio-tool", "Ratio Calculator", "Simplify a ratio and scale it to a total.", "ratio calculator simplify ratio proportion share divide"],
["average-tool", "Average Calculator", "Mean, median, mode, range and sum of numbers.", "average calculator mean median mode numbers statistics"],
["weighted-average-tool", "Weighted Average Calculator", "Average where each value has a weight.", "weighted average calculator marks credits weight grade"],
["prime-checker-tool", "Prime Number Checker", "Check if a number is prime and find nearby primes.", "prime number checker is prime factors next prime"],
["gcd-lcm-tool", "GCD / LCM Calculator", "Greatest common divisor and least common multiple.", "gcd lcm calculator hcf greatest common divisor least common multiple"],
["factorial-tool", "Factorial Calculator", "Exact factorial, permutations and combinations.", "factorial calculator ncr npr permutation combination"],
["fraction-tool", "Fraction Calculator", "Add, subtract, multiply and divide fractions.", "fraction calculator add subtract multiply divide simplify mixed"],
["quadratic-tool", "Quadratic Equation Solver", "Solve ax² + bx + c = 0 step by step.", "quadratic solver equation roots discriminant ax2 bx c"],
["scientific-calculator-tool", "Scientific Calculator", "Trig, roots, logs, powers and constants.", "scientific calculator sin cos tan sqrt log power expression"],
["fuel-cost-tool", "Fuel Cost Calculator", "Trip fuel needed and cost from mileage.", "fuel cost calculator petrol diesel trip mileage kmpl"],
["electricity-cost-tool", "Electricity Cost Calculator", "Units used and running cost of an appliance.", "electricity cost calculator units kwh appliance bill watts"],
["salary-calculator-tool", "Salary Calculator (CTC to In-Hand)", "Approximate monthly in-hand salary from CTC.", "salary calculator ctc to in hand monthly salary take home india"],
["income-tax-tool", "Income Tax Calculator — India", "Approximate new-regime tax for resident individuals.", "income tax calculator india new regime slab tax fy salary"],
["fd-tool", "FD Calculator", "Fixed deposit maturity and interest.", "fd calculator fixed deposit maturity interest bank deposit"],
["rd-tool", "RD Calculator", "Recurring deposit maturity from monthly deposits.", "rd calculator recurring deposit maturity monthly deposit interest"],
["ppf-tool", "PPF Calculator", "Public Provident Fund growth over 15+ years.", "ppf calculator public provident fund maturity yearly deposit interest"],
["gratuity-tool", "Gratuity Calculator", "Estimate gratuity from last salary and service.", "gratuity calculator india last salary years service payment"],
["cgpa-percentage-tool", "CGPA to Percentage", "Convert CGPA to percentage on common scales.", "cgpa to percentage converter cbse 9.5 cgpa percent"],
["percentage-cgpa-tool", "Percentage to CGPA", "Convert percentage back to CGPA.", "percentage to cgpa converter percent cgpa cbse"],
["marks-percentage-tool", "Marks Percentage Calculator", "Total marks, percentage, grade and subject average.", "marks percentage calculator total marks obtained grade result"],
["attendance-tool", "Attendance Calculator (75%)", "Classes you can miss or must attend.", "attendance calculator 75 percent bunk classes needed college"],
["reading-time-tool", "Reading Time Calculator", "How long a text takes to read or speak.", "reading time calculator words minutes speech time article"],
["word-counter-tool", "Word Counter", "Words, characters, sentences and paragraphs.", "word counter character count sentence paragraph text count"],
["essay-word-counter-tool", "Essay Word Counter", "Track essay length against a target word limit.", "essay word counter word limit target assignment words left"],
["citation-generator-tool", "Citation Generator (APA / MLA)", "Basic APA and MLA references for books and websites.", "citation generator apa mla reference bibliography format"],
["resume-builder-tool", "Resume Builder", "Make a clean printable resume and download it.", "resume builder cv maker printable download job fresher"],
["remove-duplicate-lines-tool", "Remove Duplicate Lines", "Keep each line once, in original order.", "remove duplicate lines dedupe text unique lines"],
["sort-lines-tool", "Sort Lines", "Sort lines A–Z, Z–A, by length or number.", "sort lines alphabetical sort text lines ascending descending"],
["reverse-text-tool", "Reverse Text", "Reverse characters, words or lines.", "reverse text backwards words lines reverse string"],
["find-replace-tool", "Find and Replace", "Replace words or patterns in text.", "find and replace text replace all regex substitute"],
["extract-emails-tool", "Extract Email Addresses", "Pull every email address out of messy text.", "extract emails email extractor find email addresses text"],
["extract-urls-tool", "Extract URLs", "Pull every link out of text or a document.", "extract urls link extractor find links text urls"],
["uppercase-converter-tool", "Uppercase Converter", "Convert text to ALL CAPS instantly.", "uppercase converter all caps capital letters text"],
["title-case-tool", "Title Case Converter", "Capitalize The First Letter Of Each Word.", "title case converter capitalize words heading case"],
["bubble-text-tool", "Bubble Text Generator", "Turn text into circled bubble letters.", "bubble text generator circled letters fancy text instagram"],
["upside-down-text-tool", "Upside Down Text", "Flip text upside down for fun posts.", "upside down text generator flip text inverted letters"],
["strikethrough-text-tool", "Strikethrough Text", "Add a line through every character.", "strikethrough text generator crossed out text line through"],
["small-caps-tool", "Small Caps Text", "Convert letters to small-capital Unicode.", "small caps text generator small capital letters fancy"],
["json-validator-tool", "JSON Validator", "Check JSON and see the exact error location.", "json validator validate json check json error syntax"],
["json-minifier-tool", "JSON Minifier", "Remove spaces and shrink JSON size.", "json minifier minify json compress json one line"],
["xml-formatter-tool", "XML Formatter", "Pretty-print or minify XML safely.", "xml formatter beautify xml minify xml pretty print"],
["yaml-formatter-tool", "YAML Formatter", "Clean indentation in basic YAML config.", "yaml formatter beautify yaml config indent format yml"],
["html-formatter-tool", "HTML Formatter & Minifier", "Beautify HTML or shrink it to one line.", "html formatter beautifier minifier format html code"],
["css-minifier-tool", "CSS Minifier", "Remove comments and spaces from CSS.", "css minifier minify css compress stylesheet smaller"],
["base32-tool", "Base32 Encode / Decode", "Encode text to Base32 or decode it back.", "base32 encode decode base32 converter text"],
["hex-text-tool", "Hex Encode / Decode", "Text to hexadecimal bytes and back.", "hex encode decode hexadecimal text converter bytes"],
["binary-text-tool", "Binary Text Converter", "Text to binary bytes and back.", "binary text converter text to binary binary to text 0101"],
["rot13-tool", "ROT13 Encoder / Decoder", "Shift letters by 13 places, both ways.", "rot13 encoder decoder cipher caesar shift letters"],
["url-parser-tool", "URL Parser", "Break a URL into protocol, host, path and params.", "url parser parse url query parameters host path protocol"],
["utm-builder-tool", "UTM Link Builder", "Add campaign tracking tags to a link.", "utm builder campaign url builder google analytics tracking link"],
["nano-id-tool", "Nano ID Generator", "Short, URL-friendly unique IDs.", "nano id generator nanoid unique id short id random"],
["gradient-generator-tool", "CSS Gradient Generator", "Create a CSS gradient with live preview.", "css gradient generator linear gradient background color css"],
["box-shadow-tool", "Box Shadow Generator", "Design a CSS box-shadow visually.", "box shadow generator css shadow card shadow design"],
["border-radius-tool", "Border Radius Generator", "Set each corner radius and copy the CSS.", "border radius generator css rounded corners radius design"],
["color-picker-tool", "Color Picker", "Pick a color and get HEX, RGB and HSL.", "color picker colour picker hex rgb hsl shades tints"],
["palette-generator-tool", "Color Palette Generator", "Harmonious color palettes from one base color.", "color palette generator colour scheme harmony complementary analogous"],
["css-button-tool", "CSS Button Generator", "Design a button and copy ready CSS.", "css button generator button design style css copy"],
["px-rem-tool", "PX to REM Converter", "Convert pixels to rem, em and percent.", "px to rem converter pixels rem em css font size"],
["blur-image-tool", "Blur Image", "Blur a photo and download the result.", "blur image photo blur hide face background blur"],
["grayscale-image-tool", "Grayscale Image", "Turn a photo black and white.", "grayscale image black and white photo converter monochrome"],
["sepia-image-tool", "Sepia Image Filter", "Give a photo a warm vintage sepia look.", "sepia filter vintage photo old photo effect image"],
["invert-image-tool", "Invert Image Colors", "Invert every color in a photo.", "invert image colors negative photo effect reverse colors"],
["image-border-tool", "Add Border to Image", "Add a colored frame around a photo.", "add border image photo frame border around picture"],
["circle-crop-tool", "Circle Crop Image", "Crop a photo into a transparent circle.", "circle crop image round profile picture circular crop png"],
["placeholder-image-tool", "Placeholder Image Generator", "Make a sized placeholder image with text.", "placeholder image generator dummy image size test image"],
["image-ascii-tool", "Image to ASCII Art", "Turn a photo into copyable ASCII art.", "image to ascii art photo text art ascii converter"],
["pdf-metadata-tool", "PDF Metadata Viewer", "See title, author, pages and PDF details.", "pdf metadata viewer pdf info title author pages details"],
["extract-pdf-text-tool", "Extract Text from PDF", "Copy the text layer out of a PDF.", "extract text pdf pdf to text copy text from pdf"],
["file-type-tool", "File Type Detector", "Identify a file from its magic bytes.", "file type detector magic bytes identify file extension unknown file"],
["batch-rename-tool", "Batch Rename Preview", "Preview new names for many files safely.", "batch rename files rename preview multiple files names"],
["hex-viewer-tool", "Hex Viewer", "View file bytes as hex and ASCII.", "hex viewer hex dump file bytes binary viewer"],
["youtube-thumbnail-tool", "YouTube Thumbnail Maker", "Design a 1280×720 thumbnail with bold text.", "youtube thumbnail maker thumbnail text design 1280x720 creator"],
["thread-splitter-tool", "Thread Splitter", "Split long text into numbered posts.", "thread splitter split text posts twitter x thread character limit"],
["social-counter-tool", "Social Character Counter", "Characters left for X, Instagram, YouTube and more.", "social character counter twitter limit instagram caption youtube title count"],
["markup-tool", "Markup Calculator", "Selling price from cost and markup percent.", "markup calculator selling price cost markup percent business"],
["break-even-tool", "Break-Even Calculator", "Units to sell before profit starts.", "break even calculator fixed cost variable cost units profit business"],
["roi-tool", "ROI Calculator", "Return on investment and annualised return.", "roi calculator return on investment profit percent annualised"],
["commission-tool", "Commission Calculator", "Commission earned on sales at a rate.", "commission calculator sales commission percent agent earnings"],
["countdown-timer-tool", "Countdown Timer", "Count down to a date or for minutes.", "countdown timer days left event timer deadline countdown"],
["stopwatch-tool", "Stopwatch", "Start, pause, lap and reset a stopwatch.", "stopwatch timer laps elapsed time sports study"],
["world-clock-tool", "World Clock", "Current time in major cities worldwide.", "world clock time zones cities india usa uk dubai singapore"],
["timezone-converter-tool", "Time Zone Converter", "Convert a time between cities and zones.", "time zone converter convert time ist est pst utc gmt cities"],
["random-number-tool", "Random Number Generator", "Fair random numbers in any range.", "random number generator rng dice number pick random integer"],
["dice-roller-tool", "Dice Roller", "Roll dice for games and decisions.", "dice roller roll dice d6 d20 game random"],
["coin-flip-tool", "Coin Flip", "Heads or tails, with a running tally.", "coin flip heads tails toss coin random decision"],
["random-color-tool", "Random Color Generator", "Surprise colors with HEX and RGB codes.", "random color generator colour random hex palette surprise"],
["random-name-tool", "Random Name Generator", "Indian first and last name ideas.", "random name generator indian names fake name ideas character"],
["number-base-tool", "Number Base Converter", "Binary, octal, decimal and hexadecimal.", "number base converter binary octal decimal hexadecimal convert"],
["week-number-tool", "Week Number Calculator", "ISO week number and day of the year.", "week number calculator iso week day of year date week"],
["working-days-tool", "Working Days Calculator", "Business days between two dates.", "working days calculator business days weekdays between dates leave"],
["random-string-tool", "Random String Generator", "Random letters, numbers and symbols.", "random string generator random text characters password string"],
["secret-key-tool", "Secret Key Generator", "Strong keys for apps and APIs, in hex or Base64.", "secret key generator api key random key hex base64 secure"],
["token-inspector-tool", "Token Inspector", "Inspect JWT structure and expiry locally.", "token inspector jwt inspect expiry header payload decode token"],
["text-redactor-tool", "Text Redactor", "Hide emails, phones, cards and IDs before sharing.", "text redactor hide personal data mask email phone card aadhaar pan redact"]
];
var CATEGORIES=[
["Malicious Website Check","malicious-check",null],
["Calculators","all-tools","calculator"],
["Security","all-tools","security"],
["Developer","all-tools","developer"],
["Network / DevOps","all-tools","network"],
["Company / Office","all-tools","company"],
["File Converters","all-tools","converters"],
["Student / Utilities","all-tools","student"],
["Image Tools","all-tools","image"],
["PDF Tools","all-tools","pdf"],
["Text & Social","all-tools","social"],
["Business","all-tools","business"],
["Design","all-tools","design"]
];

function norm(s){return " "+String(s).toLowerCase().replace(/[^a-z0-9@./ ]+/g," ").replace(/\s+/g," ").trim()+" ";}
function scrollLog(){log.scrollTop=log.scrollHeight;}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}

function addUser(text){
  var m=el("div","chat-msg user");m.appendChild(el("p",null,text));log.appendChild(m);scrollLog();
}
var BOT_SVG='<svg class="shield-bot" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><ellipse class="bot-shadow" cx="32" cy="61" rx="12" ry="2.2"/><g class="bot-bob"><path d="M32 13V7" stroke="#a81616" stroke-width="3" stroke-linecap="round"/><circle class="bot-antenna-ball" cx="32" cy="5" r="3.4" fill="#ffb020" stroke="#d97706" stroke-width="1.2"/><rect x="6.5" y="28" width="5" height="11" rx="2.5" fill="#a81616"/><rect x="52.5" y="28" width="5" height="11" rx="2.5" fill="#a81616"/><path d="M15 41q-6 1-6.5 7" fill="none" stroke="#a81616" stroke-width="4.5" stroke-linecap="round"/><circle cx="8.5" cy="49" r="3.2" fill="#fff8f3" stroke="#a81616" stroke-width="1.6"/><g class="bot-arm"><path d="M49 39q7-3 8-11" fill="none" stroke="#a81616" stroke-width="4.5" stroke-linecap="round"/><circle cx="57.5" cy="26" r="3.6" fill="#fff8f3" stroke="#a81616" stroke-width="1.6"/><path d="M55 22.5l-1.6-2.6M58 22.2l.4-3M60.6 23.4l2-2.2" stroke="#a81616" stroke-width="1.7" stroke-linecap="round"/></g><path d="M32 12l18 6v16c0 12-8 20-18 24C22 54 14 46 14 34V18l18-6Z" fill="#e0261c" stroke="#a81616" stroke-width="2" stroke-linejoin="round"/><ellipse cx="21.5" cy="21" rx="4.6" ry="2.4" fill="#fff" opacity=".38" transform="rotate(-28 21.5 21)"/><path d="M32 18.5l12.5 4V34c0 8.5-5.5 14.5-12.5 17.5C25 48.5 19.5 42.5 19.5 34V22.5l12.5-4Z" fill="#fff8f3"/><path d="M23.4 27.6q3-2.1 6.2-.2M34.4 27.4q3.2-1.9 6.2.2" fill="none" stroke="#c2410c" stroke-width="1.7" stroke-linecap="round"/><g class="bot-eye"><ellipse cx="26.5" cy="33" rx="2.7" ry="3.7" fill="#2b1714"/><circle cx="27.4" cy="31.5" r="1" fill="#fff"/></g><g class="bot-eye"><ellipse cx="37.5" cy="33" rx="2.7" ry="3.7" fill="#2b1714"/><circle cx="38.4" cy="31.5" r="1" fill="#fff"/></g><circle class="bot-cheek" cx="23.2" cy="38.6" r="2.6" fill="#ffb3a7"/><circle class="bot-cheek" cx="40.8" cy="38.6" r="2.6" fill="#ffb3a7"/><path class="bot-mouth" d="M28 40.4q4 3.6 8 0" fill="none" stroke="#2b1714" stroke-width="2.2" stroke-linecap="round"/><path d="M29.4 46.8l1.9 1.9 3.4-3.8" fill="none" stroke="#e0261c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g></svg>';
function botAvatar(){
  var a=el("span","chat-bot-avatar");a.setAttribute("aria-hidden","true");a.innerHTML=BOT_SVG;return a;
}
var speakTimer=null;
function setSpeaking(on){
  if(headAvatar)headAvatar.classList.toggle("speaking",on);
  if(statusEl)statusEl.textContent=on?"Here you go!":"Online · finds tools · drag to move";
}
function addBot(build){
  var row=el("div","chat-row");
  var avatar=botAvatar();
  var m=el("div","chat-msg bot");build(m);
  row.appendChild(avatar);row.appendChild(m);log.appendChild(row);scrollLog();
  /* speaking bounce on this message's bot + the header bot */
  avatar.classList.add("speaking");setSpeaking(true);
  clearTimeout(speakTimer);
  speakTimer=setTimeout(function(){avatar.classList.remove("speaking");setSpeaking(false);},1700);
  return m;
}
function react(elm){
  if(!elm)return;
  elm.classList.remove("bot-react");void elm.offsetWidth;elm.classList.add("bot-react");
  setTimeout(function(){elm.classList.remove("bot-react");},600);
}
function para(parent,text){parent.appendChild(el("p",null,text));}
function richPara(parent,parts){ /* parts: strings or [label,href] */
  var p=el("p");
  parts.forEach(function(part){
    if(typeof part==="string"){p.appendChild(document.createTextNode(part));}
    else{var a=el("a",null,part[0]);a.href=part[1];
      if(/^https?:/.test(part[1])){a.target="_blank";a.rel="noopener noreferrer";}
      p.appendChild(a);}
  });
  parent.appendChild(p);
}
function toolCard(parent,tool){
  var card=el("div","chat-tool");
  card.appendChild(el("b",null,tool[1]));
  card.appendChild(el("p",null,tool[2]));
  var btn=el("button","chat-open-btn","Open "+tool[1]+" →");
  btn.type="button";
  btn.setAttribute("aria-label","Open the "+tool[1]+" tool");
  btn.addEventListener("click",function(){goToTool(tool[0]);});
  card.appendChild(btn);parent.appendChild(card);
}
function categoryRow(parent){
  var row=el("div","chat-cat-row");
  CATEGORIES.forEach(function(cat){
    var b=el("button","chat-cat-btn",cat[0]);b.type="button";
    b.addEventListener("click",function(){goToCategory(cat);});
    row.appendChild(b);
  });
  parent.appendChild(row);
}
function closePanel(refocus){
  panel.classList.remove("open");
  fab.setAttribute("aria-expanded","false");
  fab.setAttribute("aria-label","Open Shield Assistant chat to find a tool. Drag to move it anywhere on screen.");
  if(refocus)fab.focus();
}
function openPanel(){
  panel.classList.add("open");
  positionPanelNearFab();
  fab.setAttribute("aria-expanded","true");
  fab.setAttribute("aria-label","Close Shield Assistant chat. Drag to move it anywhere on screen.");
  if(!greeted){greeted=true;greet();}else{scrollLog();}
  if(window.matchMedia("(min-width: 640px)").matches)input.focus();
}
function goToTool(id){
  var target=document.getElementById(id);
  closePanel(false);
  if(!target)return;
  var behavior=reduced.matches?"auto":"smooth";
  target.scrollIntoView({behavior:behavior,block:"start"});
  try{window.history.replaceState(null,"","#"+id);}catch(err){}
  var box=target;
  if(target.tagName==="SECTION"){box=target.querySelector(".card")||target;}
  box.classList.remove("chat-target-highlight");
  void box.offsetWidth;
  box.classList.add("chat-target-highlight");
  setTimeout(function(){box.classList.remove("chat-target-highlight");},2600);
}
function goToCategory(cat){
  closePanel(false);
  if(cat[2]){
    var btn=document.querySelector('.filter-btn[data-filter="'+cat[2]+'"]');
    if(btn)btn.click();
  }
  var target=document.getElementById(cat[1]);
  if(target)target.scrollIntoView({behavior:reduced.matches?"auto":"smooth",block:"start"});
  try{window.history.replaceState(null,"","#"+cat[1]);}catch(err){}
}

function greet(){
  addBot(function(m){
    para(m,"Hi! Tell me what you need, I will find the right tool for you.");
    para(m,"For example: “merge pdf”, “password leaked”, “emi calculator”, “make a meme” or “gst calculate”.");
  });
  log.scrollTop=0;
}

/* ---- matching ---- */
function scoreTool(tool,q,tokens){
  var keys=" "+tool[3]+" ",score=0;
  var phrases=tool[3].split(" ");
  /* multi-word key phrases present in the query score highest */
  var words=tool[3].split(/\s+/);
  for(var n=3;n>=2;n--){
    for(var i=0;i+n<=words.length;i++){
      var phrase=words.slice(i,i+n).join(" ");
      if(q.indexOf(" "+phrase+" ")>-1)score+=8*n;
    }
  }
  tokens.forEach(function(t){
    if(t.length<2)return;
    if(keys.indexOf(" "+t+" ")>-1)score+=t.length>=5?6:4;
    else if(t.length>=4&&keys.indexOf(" "+t)>-1)score+=3; /* prefix, e.g. compress~compressor */
  });
  var name=norm(tool[1]);
  tokens.forEach(function(t){if(t.length>=3&&name.indexOf(" "+t)>-1)score+=3;});
  return score;
}
var STOP={the:1,a:1,an:1,to:1,of:1,for:1,me:1,my:1,i:1,is:1,it:1,in:1,on:1,do:1,how:1,can:1,you:1,please:1,want:1,need:1,help:1,check:1,tool:1,tools:1,online:1,free:1,ka:1,ki:1,ke:1,hai:1,karna:1,karo:1,krna:1,kar:1,chahiye:1,mujhe:1};
function rank(query){
  var q=norm(query);
  var tokens=q.trim().split(" ").filter(function(t){return t&&!STOP[t];});
  return TOOLS.map(function(tool){return {tool:tool,score:scoreTool(tool,q,tokens)};})
    .filter(function(r){return r.score>0;})
    .sort(function(a,b){return b.score-a.score;});
}
function has(q,words){
  return words.some(function(w){return q.indexOf(" "+w+" ")>-1||q.indexOf(" "+w)>-1&&w.length>4;});
}

function answer(raw){
  var q=norm(raw);
  /* emergency first: money already lost */
  if(has(q,["lost money","money deducted","money gone","got scammed","was scammed","cheated","report fraud","report scam","helpline","1930","cybercrime","bank fraud happened","paisa gaya","paise kat","fraud ho gaya","scam ho gaya"])){
    addBot(function(m){
      para(m,"Act fast — every minute matters:");
      richPara(m,["1. Call your bank and ask them to freeze the transaction. 2. Report it on the cyber helpline ",["1930","tel:1930"]," or at ",["cybercrime.gov.in","https://cybercrime.gov.in"]," — reporting within the first hour gives the best chance of getting money back."]);
      para(m,"Never share your OTP, PIN or password with anyone, even if they claim to be from the bank.");
    });
    return;
  }
  if(has(q,["contact","email","support","reach you","talk to human","owner"])){
    addBot(function(m){
      richPara(m,["You can email us at ",["rexterdev010@gmail.com","mailto:rexterdev010@gmail.com"],". For cyber fraud, call ",["1930","tel:1930"]," or visit ",["cybercrime.gov.in","https://cybercrime.gov.in"],"."]);
    });
    return;
  }
  if(has(q,["sign up","signup","sign in","login","log in","register","account banana","create account"])||
     (has(q,["account"])&&has(q,["need","required","make","create"]))){
    addBot(function(m){para(m,"No signup needed at all. Every tool works right away, without an account, email or password.");});
    return;
  }
  if(has(q,["price","cost","paid","premium","subscription","charge","kitne paise","paisa lagega"])||
     (has(q,["free"])&&rank(raw).length===0)){
    addBot(function(m){para(m,"Yes — all 181 tools are completely free, with no signup and no limits.");});
    return;
  }
  if(has(q,["privacy","private","safe to use","is it safe","data safe","track","tracking","upload my","store my","save my data","secure"])){
    addBot(function(m){
      para(m,"Your data stays in your browser. Tools run on your device, files are never uploaded, and even this chat sends nothing anywhere — close it and it is gone.");
      para(m,"One honest exception: the Password Breach Checker sends only the first 5 characters of a scrambled hash to Have I Been Pwned, never your actual password.");
    });
    return;
  }
  if(has(q,["who are you","your name","are you ai","are you human","chatbot"])){
    addBot(function(m){para(m,"I am Shield Assistant, a small helper built into this page. I match your words to the right tool — no AI server, nothing leaves your browser.");});
    return;
  }
  if(has(q,["thank","thanks","dhanyavad","shukriya","great","awesome","nice"])){
    addBot(function(m){para(m,"You are welcome! Tell me whenever you need another tool.");});
    return;
  }
  if(has(q,["bye","goodbye","see you"])){
    addBot(function(m){para(m,"Stay safe online — and check before you click. Bye!");});
    return;
  }
  if(/^\s*(hi|hello|hey|namaste|hii+)\b/.test(raw.toLowerCase())&&raw.trim().length<24){
    addBot(function(m){para(m,"Hi! Tell me what you need, I will find the right tool for you.");});
    return;
  }
  if(has(q,["all tools","list tools","show tools","categories","category","what tools","which tools","menu","options"])&&rank(raw).length===0){
    addBot(function(m){
      para(m,"There are 181 free tools in these groups. Pick one, or just tell me the job:");
      categoryRow(m);
    });
    return;
  }
  /* generic "convert a file" with no specific format named */
  if(has(q,["convert a file","convert file","file convert","file converter","convert my file","convert files"])){
    addBot(function(m){
      para(m,"Sure — what kind of file? These are the most used converters:");
      ["pdf-compress-tool","image-tool","pdf-merge-tool","images-pdf-tool"].forEach(function(id){
        toolCard(m,TOOLS.filter(function(t){return t[0]===id;})[0]);
      });
      para(m,"Or browse all 15 file converters:");
      var row=el("div","chat-cat-row");
      var b=el("button","chat-cat-btn","All File Converters");b.type="button";
      b.addEventListener("click",function(){goToCategory(CATEGORIES[5]);});
      row.appendChild(b);m.appendChild(row);
    });
    return;
  }

  var results=rank(raw);
  if(results.length===0){
    addBot(function(m){
      para(m,"I could not match that to a tool yet. Try words like “compress pdf”, “photo size”, “scam link”, “emi”, “meme” or “json” — or pick a category:");
      categoryRow(m);
      para(m,"You can also use the search box in the All Tools section.");
    });
    return;
  }
  var top=results[0],second=results[1];
  var confident=top.score>=9&&(!second||top.score>second.score*1.35);
  if(confident){
    addBot(function(m){
      para(m,"This is the one you need:");
      toolCard(m,top.tool);
      if(top.tool[0]==="link-checker"||top.tool[0]==="message-checker"||top.tool[0]==="upi-checker"||top.tool[0]==="qr-scanner-tool"){
        richPara(m,["Already lost money? Call ",["1930","tel:1930"]," immediately."]);
      }
    });
  }else{
    addBot(function(m){
      para(m,"These look closest — pick the one you meant:");
      results.slice(0,3).forEach(function(r){toolCard(m,r.tool);});
    });
  }
}

function ask(text){
  var clean=String(text||"").trim();
  if(!clean||busy)return;
  addUser(clean);
  busy=true;
  var row=el("div","chat-row");
  var avatar=botAvatar();avatar.classList.add("thinking");
  var typing=el("div","chat-typing");
  typing.setAttribute("aria-label","Shield Assistant is typing");
  typing.appendChild(el("i"));typing.appendChild(el("i"));typing.appendChild(el("i"));
  row.appendChild(avatar);row.appendChild(typing);
  log.appendChild(row);scrollLog();
  if(headAvatar)headAvatar.classList.add("thinking");
  if(statusEl)statusEl.textContent="Thinking…";
  setTimeout(function(){
    row.remove();busy=false;
    if(headAvatar)headAvatar.classList.remove("thinking");
    answer(clean);
  },reduced.matches?60:720);
}

/* ---- Floatable: drag the Ask Shield pill, or the card by its header,
   anywhere on screen (touch or mouse). A plain tap still opens/closes.
   Position is kept only for this visit — nothing is stored. ---- */
var fabMoved=false,suppressFabClick=false,dragState=null;
function bottomInset(){
  var n=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--bottom-padding"));
  return isFinite(n)?n:0;
}
function placeFloating(elm,x,y){
  var r=elm.getBoundingClientRect(),margin=8,vv=window.visualViewport;
  var viewW=vv?vv.offsetLeft+vv.width:window.innerWidth;
  var viewH=vv?vv.offsetTop+vv.height:window.innerHeight;
  var maxX=Math.max(margin,viewW-r.width-margin);
  var maxY=Math.max(margin,viewH-bottomInset()-r.height-margin);
  elm.style.left=Math.min(Math.max(margin,x),maxX)+"px";
  elm.style.top=Math.min(Math.max(margin,y),maxY)+"px";
  elm.style.right="auto";elm.style.bottom="auto";
}
function positionPanelNearFab(){
  if(!fabMoved)return; /* untouched: keep the default top-right spot */
  var fr=fab.getBoundingClientRect(),pr=panel.getBoundingClientRect(),gap=12;
  var y=fr.top-pr.height-gap;
  if(y<8)y=fr.bottom+gap; /* pill near the top: card opens below it */
  placeFloating(panel,fr.right-pr.width,y);
}
function makeDraggable(elm,handle){
  if(!elm||!handle)return;
  handle.addEventListener("pointerdown",function(e){
    if(e.button!==undefined&&e.button!==0)return;
    if(handle!==elm&&e.target.closest&&e.target.closest("button"))return;
    var r=elm.getBoundingClientRect();
    dragState={elm:elm,id:e.pointerId,startX:e.clientX,startY:e.clientY,
      origX:r.left,origY:r.top,active:false};
    try{handle.setPointerCapture(e.pointerId);}catch(err){}
  });
  handle.addEventListener("pointermove",function(e){
    if(!dragState||dragState.elm!==elm||e.pointerId!==dragState.id)return;
    var dx=e.clientX-dragState.startX,dy=e.clientY-dragState.startY;
    if(!dragState.active){
      if(Math.hypot(dx,dy)<6)return; /* still a tap, not a drag */
      dragState.active=true;
      elm.classList.add("dragging");
      if(elm===fab)fabMoved=true;
    }
    e.preventDefault();
    placeFloating(elm,dragState.origX+dx,dragState.origY+dy);
    if(elm===fab&&panel.classList.contains("open"))positionPanelNearFab();
  });
  function endDrag(e){
    if(!dragState||dragState.elm!==elm||e.pointerId!==dragState.id)return;
    if(dragState.active&&elm===fab){
      suppressFabClick=true; /* the tap that ends a drag must not toggle the card */
      setTimeout(function(){suppressFabClick=false;},400);
    }
    elm.classList.remove("dragging");
    dragState=null;
  }
  handle.addEventListener("pointerup",endDrag);
  handle.addEventListener("pointercancel",endDrag);
}
makeDraggable(fab,fab);
makeDraggable(panel,head);
/* Keyboard: arrow keys nudge the focused pill / card header (Shift = bigger steps) */
function arrowMove(elm,e){
  var step=e.shiftKey?48:16,dx=0,dy=0;
  if(e.key==="ArrowLeft")dx=-step;
  else if(e.key==="ArrowRight")dx=step;
  else if(e.key==="ArrowUp")dy=-step;
  else if(e.key==="ArrowDown")dy=step;
  else return false;
  e.preventDefault();
  var r=elm.getBoundingClientRect();
  if(elm===fab)fabMoved=true;
  placeFloating(elm,r.left+dx,r.top+dy);
  return true;
}
fab.addEventListener("keydown",function(e){
  if(arrowMove(fab,e)&&panel.classList.contains("open"))positionPanelNearFab();
});
if(head)head.addEventListener("keydown",function(e){
  if(e.target===head)arrowMove(panel,e);
});
/* Keep a moved pill/card on screen when the window or keyboard resizes */
function clampFloating(){
  if(fabMoved){var fr=fab.getBoundingClientRect();placeFloating(fab,fr.left,fr.top);}
  if(panel.classList.contains("open")&&panel.style.left){
    var pr=panel.getBoundingClientRect();placeFloating(panel,pr.left,pr.top);
  }
}
window.addEventListener("resize",clampFloating);
if(window.visualViewport)window.visualViewport.addEventListener("resize",clampFloating);

fab.addEventListener("click",function(){
  if(suppressFabClick){suppressFabClick=false;return;}
  react(fab);
  if(panel.classList.contains("open"))closePanel(true);
  else{openPanel();react(headAvatar);}
});
closeBtn.addEventListener("click",function(){closePanel(true);});
clearBtn.addEventListener("click",function(){
  log.innerHTML="";greeted=true;react(headAvatar);greet();input.focus();
});
form.addEventListener("submit",function(e){
  e.preventDefault();
  var v=input.value;input.value="";ask(v);
});
chips.addEventListener("click",function(e){
  var btn=e.target.closest(".chat-chip");
  if(btn)ask(btn.textContent);
});
document.addEventListener("keydown",function(e){
  if(e.key==="Escape"&&panel.classList.contains("open"))closePanel(true);
});
})();
