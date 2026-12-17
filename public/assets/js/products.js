/* ==========================================================================
   Pawfect BD — catalogue and content
   Edit products, services, tips, reviews, FAQs and bundle plans here.
   Prices are in BDT and are written as plain numbers (1150 = ৳1,150).
   Product images are copyright-free Pexels photos loaded from their CDN.
   ========================================================================== */
(function () {
  "use strict";

  function px(id, w, h) {
    return "https://images.pexels.com/photos/" + id + "/pexels-photo-" + id +
      ".jpeg?auto=compress&cs=tinysrgb&w=" + w + "&h=" + h + "&fit=crop";
  }

  window.PET_TYPES = [
    { key: "cats", label: "Cats", blurb: "Food, litter & toys", image: px(16587671, 700, 700) },
    { key: "dogs", label: "Dogs", blurb: "Kibble, beds & walks", image: px(18168206, 700, 700) },
    { key: "birds", label: "Birds", blurb: "Seed, cages & perches", image: px(40252961, 700, 700) },
    { key: "fish", label: "Fish", blurb: "Flakes, tanks & decor", image: px(37431486, 700, 700) }
  ];

  window.PRODUCTS = [
    {
      id: "cat-food-adult",
      name: "Pawsome Adult Cat Food",
      subtitle: "Chicken & rice slow-cooked kibble",
      petType: ["cats"],
      category: "food",
      variants: [
        { label: "1.5 kg", price: 1150 },
        { label: "3 kg", price: 2050 },
        { label: "7 kg", price: 4300 }
      ],
      images: [px(13317322, 1000, 1000), px(5822458, 1000, 1000)],
      rating: 4.8,
      reviews: 126,
      lifeStage: "Adult · 1–7 years",
      description: "Slow-cooked chicken with rice and pumpkin, made for grown cats who nap hard and play harder. Small, crunchy kibble keeps teeth busy and the kitchen floor clean.",
      guide: "Start with 40 g a day for a 3 kg cat and adjust with your vet. Split it into two meals, keep fresh water beside the bowl, and move to the next size slowly over five days.",
      specs: [["Pack sizes", "1.5 kg · 3 kg · 7 kg"], ["Crude protein", "32%"], ["Life stage", "Adult 1–7 years"], ["Made in", "Bangladesh"]],
      features: ["No artificial colours", "Chicken as first ingredient", "Resealable pouch"],
      badge: "Best seller"
    },
    {
      id: "cat-food-kitten",
      name: "Little Whiskers Kitten Food",
      subtitle: "Salmon & rice for growing kittens",
      petType: ["cats"],
      category: "food",
      variants: [
        { label: "1 kg", price: 980 },
        { label: "2 kg", price: 1780 },
        { label: "4 kg", price: 3200 }
      ],
      images: [px(17514361, 1000, 1000), px(6782551, 1000, 1000)],
      rating: 4.9,
      reviews: 88,
      lifeStage: "Kitten · 2–12 months",
      description: "Tiny kibble with salmon oil and calcium for the first year of zoomies. Gentle on small tummies and easy for milk teeth to crunch.",
      guide: "Kittens eat little and often. Offer 20–30 g four times a day up to 6 months, then three meals until their first birthday. Soak in warm water for very young kittens.",
      specs: [["Pack sizes", "1 kg · 2 kg · 4 kg"], ["Crude protein", "36%"], ["Life stage", "Kitten 2–12 months"], ["Made in", "Bangladesh"]],
      features: ["DHA for development", "Salmon oil for coat", "Small kibble"],
      badge: "Vet pick"
    },
    {
      id: "cat-treats",
      name: "Crunchy Ocean Fish Treats",
      subtitle: "Freeze-dried fish bites",
      petType: ["cats"],
      category: "food",
      variants: [
        { label: "60 g", price: 320 },
        { label: "150 g", price: 690 }
      ],
      images: [px(29252264, 1000, 1000), px(5779348, 1000, 1000)],
      rating: 4.7,
      reviews: 214,
      lifeStage: "All ages",
      description: "One ingredient, one very loud purr. Freeze-dried fish bites for training, pill pockets or the look your cat gives at 4 pm.",
      guide: "Keep treats under 10% of daily food. Two or three bites are plenty for a training session, and always pair with fresh water.",
      specs: [["Pack sizes", "60 g · 150 g"], ["Ingredients", "Ocean fish"], ["Life stage", "All ages"], ["Texture", "Crunchy"]],
      features: ["Single ingredient", "No added salt", "Resealable jar"],
      badge: ""
    },
    {
      id: "cat-litter",
      name: "Cloud Soft Clumping Litter",
      subtitle: "Lavender, low-dust bentonite",
      petType: ["cats"],
      category: "litter",
      variants: [
        { label: "5 kg", price: 850 },
        { label: "10 kg", price: 1550 }
      ],
      images: [px(13705497, 1000, 1000), px(13705506, 1000, 1000)],
      rating: 4.6,
      reviews: 97,
      lifeStage: "All ages",
      description: "Fine-grain litter that clumps in seconds and keeps the bathroom smelling like a garden, not a litter box. Low dust for small flats and sensitive noses.",
      guide: "Fill the tray to 5 cm, scoop solids daily and replace the full tray every three weeks. Store the bag sealed and away from damp.",
      specs: [["Pack sizes", "5 kg · 10 kg"], ["Material", "Bentonite clay"], ["Scent", "Lavender"], ["Clump time", "Under 10 seconds"]],
      features: ["99% dust free", "Strong clumps", "Odour lock"],
      badge: "Low dust"
    },
    {
      id: "cat-toy-crochet",
      name: "Crochet Critter Toy Set",
      subtitle: "Three handmade catnip toys",
      petType: ["cats"],
      category: "toys",
      variants: [
        { label: "3 toys", price: 520 },
        { label: "6 toys", price: 940 }
      ],
      images: [px(38724006, 1000, 1000), px(38745724, 1000, 1000)],
      rating: 4.8,
      reviews: 63,
      lifeStage: "All ages",
      description: "Soft cotton critters stuffed with organic catnip and a little crinkle. Light enough to bat under the sofa, tough enough for daily wrestling.",
      guide: "Rotate two toys at a time so they stay exciting. Check seams weekly and retire any toy that starts to fray.",
      specs: [["Set size", "3 or 6 toys"], ["Material", "Cotton & catnip"], ["Size", "6–8 cm"], ["Care", "Spot clean"]],
      features: ["Organic catnip", "Handmade", "Crinkle centre"],
      badge: "New"
    },
    {
      id: "cat-toy-feather",
      name: "Feather Wand Cat Toy",
      subtitle: "Springy wand with natural feathers",
      petType: ["cats"],
      category: "toys",
      variants: [
        { label: "Single", price: 350 },
        { label: "Twin pack", price: 620 }
      ],
      images: [px(19237486, 1000, 1000), px(13253822, 1000, 1000)],
      rating: 4.7,
      reviews: 142,
      lifeStage: "All ages",
      description: "A 60 cm wand with a bell and a feather tail that moves like a bird. Ten minutes of this and your cat will sleep through your meeting.",
      guide: "Play on carpet, not near breakables. Put the wand away after play so the feather keeps its magic, and let your cat catch it now and then.",
      specs: [["Length", "60 cm"], ["Materials", "Birch, cotton, feathers"], ["Pack", "Single or twin"], ["Bell", "Yes"]],
      features: ["Natural feathers", "Flexible tip", "Bell included"],
      badge: ""
    },
    {
      id: "cat-bed-cave",
      name: "Cloud Cave Cat Bed",
      subtitle: "Fleece cave with a plush cushion",
      petType: ["cats"],
      category: "accessories",
      variants: [
        { label: "Small", price: 1450 },
        { label: "Medium", price: 1950 }
      ],
      images: [px(39604091, 1000, 1000), px(866496, 1000, 1000)],
      rating: 4.8,
      reviews: 76,
      lifeStage: "All ages",
      description: "A quiet, cave-shaped bed for cats who like to hide from the world (and the vacuum). The cushion is removable and machine washable.",
      guide: "Place it somewhere warm and slightly high — cats feel safer with a view. Wash the cushion at 30°C and air the cave dry.",
      specs: [["Sizes", "Small 40 cm · Medium 50 cm"], ["Material", "Fleece & foam"], ["Cushion", "Removable"], ["Care", "Machine wash 30°C"]],
      features: ["Non-slip base", "Washable cushion", "Self-warming fleece"],
      badge: ""
    },
    {
      id: "cat-scratcher",
      name: "Sisal Rope Scratching Post",
      subtitle: "Tall post with a dangling pom-pom",
      petType: ["cats"],
      category: "accessories",
      variants: [
        { label: "45 cm", price: 1250 },
        { label: "70 cm", price: 1850 }
      ],
      images: [px(6853522, 1000, 1000), px(7725967, 1000, 1000)],
      rating: 4.6,
      reviews: 54,
      lifeStage: "All ages",
      description: "Tightly wound sisal on a sturdy base, tall enough for a full stretch. The pom-pom buys you time to move your favourite sofa.",
      guide: "Stand it next to the place your cat already scratches. Rub a little catnip on the rope in week one, then leave it alone.",
      specs: [["Heights", "45 cm · 70 cm"], ["Rope", "Natural sisal"], ["Base", "Birch ply"], ["Assembly", "Two screws"]],
      features: ["Replaceable rope", "Weighted base", "Pom-pom toy"],
      badge: ""
    },
    {
      id: "dog-food-adult",
      name: "Good Boy Adult Dog Food",
      subtitle: "Beef & vegetable kibble",
      petType: ["dogs"],
      category: "food",
      variants: [
        { label: "3 kg", price: 1650 },
        { label: "8 kg", price: 3900 },
        { label: "15 kg", price: 6800 }
      ],
      images: [px(8434635, 1000, 1000), px(8434641, 1000, 1000)],
      rating: 4.7,
      reviews: 188,
      lifeStage: "Adult · 1–7 years",
      description: "Everyday kibble for street walks, sofa naps and the occasional stolen roti. Beef, rice and vegetables in a size that suits medium and large mouths.",
      guide: "A 15 kg dog needs roughly 250 g a day, split into two meals. Reduce by 10% if the weight creeps up, and always keep water nearby.",
      specs: [["Pack sizes", "3 kg · 8 kg · 15 kg"], ["Crude protein", "26%"], ["Life stage", "Adult 1–7 years"], ["Made in", "Bangladesh"]],
      features: ["Beef first ingredient", "Added omega 3", "Resealable bag"],
      badge: "Best seller"
    },
    {
      id: "dog-food-puppy",
      name: "Tiny Tails Puppy Kibble",
      subtitle: "Lamb & rice for growing dogs",
      petType: ["dogs"],
      category: "food",
      variants: [
        { label: "1.5 kg", price: 1150 },
        { label: "4 kg", price: 2650 }
      ],
      images: [px(6568950, 1000, 1000), px(8434770, 1000, 1000)],
      rating: 4.8,
      reviews: 103,
      lifeStage: "Puppy · 2–18 months",
      description: "Small, soft kibble with lamb, rice and calcium for puppies learning that shoes are not food. Sized for tiny mouths and big appetites.",
      guide: "Feed 25 g per kilo of expected adult weight, split across three or four meals. Switch from puppy to adult food around 18 months.",
      specs: [["Pack sizes", "1.5 kg · 4 kg"], ["Crude protein", "30%"], ["Life stage", "Puppy 2–18 months"], ["Made in", "Bangladesh"]],
      features: ["Small kibble", "Calcium & DHA", "Gentle on tummies"],
      badge: ""
    },
    {
      id: "dog-treats",
      name: "Bone Broth Biscuits",
      subtitle: "Oven-baked peanut butter bones",
      petType: ["dogs"],
      category: "food",
      variants: [
        { label: "200 g", price: 380 },
        { label: "500 g", price: 820 }
      ],
      images: [px(8121148, 1000, 1000), px(8121154, 1000, 1000)],
      rating: 4.8,
      reviews: 240,
      lifeStage: "All ages",
      description: "Crunchy little bones baked with peanut butter and bone broth. The bribe that works every single time, even on a stubborn Shih Tzu.",
      guide: "Two to four biscuits a day for a medium dog. Break them in half for training and cut back dinner slightly on heavy treat days.",
      specs: [["Pack sizes", "200 g · 500 g"], ["Flavour", "Peanut butter"], ["Texture", "Crunchy"], ["Life stage", "All ages"]],
      features: ["Oven baked", "No artificial flavours", "Training size"],
      badge: "Baked fresh"
    },
    {
      id: "dog-rope",
      name: "Cotton Rope Tug Toy",
      subtitle: "Braided tug toy for two-player games",
      petType: ["dogs"],
      category: "toys",
      variants: [
        { label: "Medium", price: 420 },
        { label: "Large", price: 650 }
      ],
      images: [px(18478445, 1000, 1000), px(11740792, 1000, 1000)],
      rating: 4.6,
      reviews: 91,
      lifeStage: "All ages",
      description: "Strong cotton rope with a knotted centre, made for tug-of-war in the corridor. Also doubles as a soft floss for teeth.",
      guide: "Play tug on soft ground and let your dog win sometimes. Put it away after play and replace it once the knots start to open.",
      specs: [["Sizes", "Medium 30 cm · Large 42 cm"], ["Material", "Cotton"], ["Weight", "180 g"], ["Machine wash", "Yes"]],
      features: ["Braided cotton", "Two-player toy", "Washable"],
      badge: ""
    },
    {
      id: "dog-plush",
      name: "Squeaky Monkey Plush",
      subtitle: "Soft toy with a hidden squeaker",
      petType: ["dogs"],
      category: "toys",
      variants: [
        { label: "Small", price: 480 },
        { label: "Large", price: 760 }
      ],
      images: [px(14084426, 1000, 1000), px(5942483, 1000, 1000)],
      rating: 4.5,
      reviews: 67,
      lifeStage: "All ages",
      description: "A floppy monkey with a squeaker in the belly and stitching that survives a decent amount of enthusiasm. Stuffed with recycled fibre.",
      guide: "Supervise plush play, especially with heavy chewers. Remove the toy once it starts to tear so the squeaker stays out of reach.",
      specs: [["Sizes", "Small 20 cm · Large 32 cm"], ["Material", "Recycled plush"], ["Squeaker", "Inside belly"], ["Care", "Spot clean"]],
      features: ["Recycled filling", "Double stitched", "Squeaky"],
      badge: ""
    },
    {
      id: "pet-bed-ortho",
      name: "Dreamer Orthopedic Bed",
      subtitle: "Memory foam bed with a washable cover",
      petType: ["cats", "dogs"],
      category: "accessories",
      variants: [
        { label: "Small", price: 2200 },
        { label: "Medium", price: 2950 },
        { label: "Large", price: 3850 }
      ],
      images: [px(28802825, 1000, 1000), px(4445456, 1000, 1000)],
      rating: 4.9,
      reviews: 154,
      lifeStage: "All ages · Senior friendly",
      description: "A dense memory-foam base with a raised rim for chin rests. Kind to older joints and to anyone who has ever bought three beds that were ignored.",
      guide: "Give your pet a week to get used to it. Put a worn T-shirt on the cover at first, and wash the cover monthly at 30°C.",
      specs: [["Sizes", "S 60×45 · M 80×60 · L 100×70 cm"], ["Fill", "Memory foam"], ["Cover", "Removable, washable"], ["Base", "Water resistant"]],
      features: ["Joint support", "Washable cover", "Non-slip base"],
      badge: "Sleep well"
    },
    {
      id: "pet-carrier",
      name: "SkyPaw Travel Carrier",
      subtitle: "Ventilated carrier for cats and small dogs",
      petType: ["cats", "dogs"],
      category: "accessories",
      variants: [
        { label: "Small", price: 1650 },
        { label: "Medium", price: 2150 }
      ],
      images: [px(35651203, 1000, 1000), px(37804223, 1000, 1000)],
      rating: 4.7,
      reviews: 82,
      lifeStage: "All ages",
      description: "A sturdy carrier with mesh panels on three sides, a soft fleece mat and a seatbelt loop. For vet visits, CNG rides and the occasional move.",
      guide: "Leave the carrier open at home for a few days with a treat inside. Clip the seatbelt loop through the handle, never the mesh.",
      specs: [["Sizes", "S 40×28×28 · M 48×32×32 cm"], ["Max load", "7 kg"], ["Ventilation", "3 mesh panels"], ["Mat", "Removable fleece"]],
      features: ["Seatbelt loop", "Fleece mat", "Top and side opening"],
      badge: ""
    },
    {
      id: "dog-collar",
      name: "Reflective Collar & Leash Set",
      subtitle: "Padded collar with a matching lead",
      petType: ["dogs"],
      category: "accessories",
      variants: [
        { label: "Small", price: 650 },
        { label: "Medium", price: 780 },
        { label: "Large", price: 920 }
      ],
      images: [px(18491560, 1000, 1000), px(15289416, 1000, 1000)],
      rating: 4.8,
      reviews: 119,
      lifeStage: "All ages",
      description: "A soft padded collar and a 1.5 m lead with reflective stitching for evening walks around the block. Metal buckles, no plastic squeaks.",
      guide: "You should fit two fingers under the collar. Check the fit monthly for puppies, and rinse the lead after a muddy walk.",
      specs: [["Sizes", "S · M · L"], ["Lead length", "1.5 m"], ["Material", "Nylon & neoprene"], ["Buckle", "Zinc alloy"]],
      features: ["Reflective stitch", "Padded handle", "Matching set"],
      badge: ""
    },
    {
      id: "pet-bowl",
      name: "Steel Non-Slip Food Bowl",
      subtitle: "Weighted stainless steel bowl",
      petType: ["cats", "dogs"],
      category: "accessories",
      variants: [
        { label: "500 ml", price: 480 },
        { label: "900 ml", price: 650 }
      ],
      images: [px(8434633, 1000, 1000), px(4432260, 1000, 1000)],
      rating: 4.6,
      reviews: 134,
      lifeStage: "All ages",
      description: "A simple, heavy bowl that stays where you put it. Dishwasher safe, rust resistant, and easy to wipe between meals.",
      guide: "Wash daily with warm soapy water. For flat-faced dogs, a shallow bowl is easier to use than a deep one.",
      specs: [["Sizes", "500 ml · 900 ml"], ["Material", "304 stainless steel"], ["Base", "Silicone ring"], ["Dishwasher", "Safe"]],
      features: ["Non-slip base", "Rust resistant", "Dishwasher safe"],
      badge: ""
    },
    {
      id: "pet-bowl-ceramic",
      name: "Double Ceramic Bowl Set",
      subtitle: "Two stoneware bowls on a wooden stand",
      petType: ["cats"],
      category: "accessories",
      variants: [
        { label: "2 × 300 ml", price: 1250 }
      ],
      images: [px(12198956, 1000, 1000), px(8473516, 1000, 1000)],
      rating: 4.7,
      reviews: 58,
      lifeStage: "All ages",
      description: "Two glazed stoneware bowls in a warm acacia stand — one for water, one for dinner. Heavy enough that a determined cat cannot skate it across the floor.",
      guide: "Hand wash the bowls; wipe the stand with a damp cloth. Refill water twice a day in summer.",
      specs: [["Capacity", "2 × 300 ml"], ["Bowls", "Glazed stoneware"], ["Stand", "Acacia wood"], ["Care", "Hand wash"]],
      features: ["Anti-slip stand", "Food-safe glaze", "Two bowls"],
      badge: ""
    },
    {
      id: "pet-shampoo",
      name: "Gentle Aloe Coat Shampoo",
      subtitle: "Tear-free wash for cats and dogs",
      petType: ["cats", "dogs"],
      category: "grooming",
      variants: [
        { label: "250 ml", price: 450 },
        { label: "500 ml", price: 750 }
      ],
      images: [px(1436139, 1000, 1000), px(19145883, 1000, 1000)],
      rating: 4.7,
      reviews: 96,
      lifeStage: "All ages · 8 weeks+",
      description: "A mild aloe and oatmeal shampoo that rinses clean and leaves the coat soft without the perfume cloud. Tear-free, so bath time is one argument shorter.",
      guide: "Wet the coat, lather a coin-sized amount, avoid the eyes and ears, then rinse twice. Towel dry and keep your pet warm afterwards.",
      specs: [["Sizes", "250 ml · 500 ml"], ["pH", "Balanced for pets"], ["Scent", "Light aloe"], ["Age", "8 weeks+"]],
      features: ["Tear-free", "Aloe & oatmeal", "No parabens"],
      badge: "Tear-free"
    },
    {
      id: "dog-brush",
      name: "De-Shedding Brush",
      subtitle: "Fine pins with a soft grip",
      petType: ["cats", "dogs"],
      category: "grooming",
      variants: [
        { label: "Standard", price: 550 },
        { label: "Pro", price: 890 }
      ],
      images: [px(8498858, 1000, 1000), px(8498543, 1000, 1000)],
      rating: 4.8,
      reviews: 171,
      lifeStage: "All ages",
      description: "Rounded steel pins that lift loose fur without scraping skin. The rubber grip stays put even when your hand is covered in fluff.",
      guide: "Brush in the direction of the coat for five minutes, twice a week. Use gentle pressure and stop if the skin looks pink.",
      specs: [["Sizes", "Standard · Pro"], ["Pins", "Rounded steel"], ["Handle", "Rubber grip"], ["Self-cleaning", "Pro only"]],
      features: ["Rounded pins", "Self-cleaning button", "Ergonomic grip"],
      badge: ""
    },
    {
      id: "bird-seed",
      name: "Sunrise Parrot Seed Mix",
      subtitle: "Clean seed mix for small parrots",
      petType: ["birds"],
      category: "food",
      variants: [
        { label: "500 g", price: 420 },
        { label: "1 kg", price: 760 }
      ],
      images: [px(34951080, 1000, 1000), px(10502518, 1000, 1000)],
      rating: 4.7,
      reviews: 64,
      lifeStage: "Adult birds",
      description: "A clean, dust-free mix of millet, canary seed, oats and sunflower. Sorted by hand so the bag is seed, not husk and powder.",
      guide: "Offer two tablespoons a day for a small parrot and top up fresh vegetables. Remove uneaten seed from the dish each morning.",
      specs: [["Pack sizes", "500 g · 1 kg"], ["Mix", "Millet, canary, oats, sunflower"], ["Dust", "Low"], ["Life stage", "Adult birds"]],
      features: ["Hand sorted", "Low dust", "Resealable bag"],
      badge: ""
    },
    {
      id: "bird-cage",
      name: "Heritage Bird Cage & Perch",
      subtitle: "Powder-coated cage with two perches",
      petType: ["birds"],
      category: "accessories",
      variants: [
        { label: "Small", price: 2900 },
        { label: "Medium", price: 3800 }
      ],
      images: [px(32707900, 1000, 1000), px(37656871, 1000, 1000)],
      rating: 4.5,
      reviews: 38,
      lifeStage: "Small to medium birds",
      description: "A roomy cage with two natural wood perches, a slide-out tray and a swing. The bars are spaced for budgies and lovebirds.",
      guide: "Place the cage away from direct sun and kitchen smoke. Clean the tray twice a week and let your bird out for supervised flying daily.",
      specs: [["Sizes", "S 45×35×55 · M 55×42×68 cm"], ["Bar spacing", "1.2 cm"], ["Perches", "2 natural wood"], ["Tray", "Slide-out"]],
      features: ["Non-toxic coating", "Slide-out tray", "Swing included"],
      badge: ""
    },
    {
      id: "fish-flakes",
      name: "Colour Boost Goldfish Flakes",
      subtitle: "Slow-sinking flakes with spirulina",
      petType: ["fish"],
      category: "food",
      variants: [
        { label: "100 g", price: 280 },
        { label: "250 g", price: 560 }
      ],
      images: [px(3513239, 1000, 1000), px(19680232, 1000, 1000)],
      rating: 4.6,
      reviews: 73,
      lifeStage: "Goldfish & community fish",
      description: "Flakes that sink slowly so goldfish can eat at their own pace, with spirulina for colour and a formula that keeps water clearer for longer.",
      guide: "Feed only what the fish finish in two minutes, once or twice a day. Remove leftover flakes and change 20% of the water weekly.",
      specs: [["Pack sizes", "100 g · 250 g"], ["Type", "Slow-sinking flakes"], ["Key ingredient", "Spirulina"], ["For", "Goldfish & community fish"]],
      features: ["Colour support", "Low waste", "Resealable tub"],
      badge: ""
    },
    {
      id: "aquarium-kit",
      name: "Nano Aquarium Starter Kit",
      subtitle: "Tank, filter, light and thermometer",
      petType: ["fish"],
      category: "accessories",
      variants: [
        { label: "30 L", price: 4500 },
        { label: "45 L", price: 5900 }
      ],
      images: [px(9954211, 1000, 1000), px(12829679, 1000, 1000)],
      rating: 4.8,
      reviews: 41,
      lifeStage: "Freshwater",
      description: "Everything for a first freshwater tank in one box: glass tank, quiet filter, LED light, thermometer and a starter guide in Bangla and English.",
      guide: "Cycle the tank for seven days before adding fish. Keep the filter running 24/7 and top up with de-chlorinated water only.",
      specs: [["Sizes", "30 L · 45 L"], ["Includes", "Tank, filter, LED, thermometer"], ["Glass", "5 mm rimless"], ["Type", "Freshwater"]],
      features: ["Quiet filter", "LED light", "Beginner guide"],
      badge: "New"
    },
    {
      id: "pet-wipes",
      name: "Paw & Coat Grooming Wipes",
      subtitle: "Fragrance-free wipes for muddy paws",
      petType: ["cats", "dogs"],
      category: "grooming",
      variants: [
        { label: "40 wipes", price: 390 },
        { label: "80 wipes", price: 690 }
      ],
      images: [px(16544122, 1000, 1000), px(19145882, 1000, 1000)],
      rating: 4.5,
      reviews: 58,
      lifeStage: "All ages",
      description: "Thick, soft wipes for paws, faces and the mystery stain on the sofa. Fragrance-free and gentle enough for daily use after the evening walk.",
      guide: "Wipe paws from the top down and dry afterwards. Do not use inside ears or on broken skin; use one wipe per paw on muddy days.",
      specs: [["Packs", "40 · 80 wipes"], ["Scent", "Fragrance free"], ["Material", "Plant fibre"], ["Age", "8 weeks+"]],
      features: ["Fragrance free", "Aloe infused", "Resealable pack"],
      badge: ""
    },
    {
      id: "bird-millet",
      name: "Honey Millet Treat Sticks",
      subtitle: "Hand-held treats for taming",
      petType: ["birds"],
      category: "food",
      variants: [
        { label: "2 sticks", price: 180 },
        { label: "6 sticks", price: 450 }
      ],
      images: [px(10502518, 1000, 1000), px(39460526, 1000, 1000)],
      rating: 4.7,
      reviews: 49,
      lifeStage: "Small birds",
      description: "Honey-coated millet sprays that make a parrot forget it was nervous. The easiest way to start hand-taming a new budgie.",
      guide: "Offer half a stick as a treat, not a meal. Hold it still and let the bird come to you; never chase with the stick.",
      specs: [["Packs", "2 · 6 sticks"], ["Coating", "Light honey"], ["For", "Budgies, lovebirds, cockatiels"], ["Storage", "Dry place"]],
      features: ["Hand-taming helper", "Natural millet", "No artificial colour"],
      badge: ""
    }
  ];

  window.SERVICES = [
    {
      id: "groom-full",
      name: "Full Groom & Style",
      petType: ["cats", "dogs"],
      price: 1800,
      durationMin: 90,
      durationText: "90 min",
      description: "Bath, blow-dry, full trim, nail clipping, ear clean and a finishing bow. One groomer per pet, start to finish.",
      image: px(19145879, 800, 600),
      badge: "Most booked"
    },
    {
      id: "groom-bath",
      name: "Bath & Blow-Dry",
      petType: ["cats", "dogs"],
      price: 1200,
      durationMin: 60,
      durationText: "60 min",
      description: "A gentle wash, towel dry and low-heat blow-dry with a brush-out. Best for monthly upkeep between full grooms.",
      image: px(6131161, 800, 600),
      badge: ""
    },
    {
      id: "vet-check",
      name: "Vet Health Check",
      petType: ["cats", "dogs"],
      price: 800,
      durationMin: 30,
      durationText: "30 min",
      description: "A 30-minute checkup with weight, teeth, ears, skin and a written summary. Walk in at the shop or ask for a home visit.",
      image: px(22504402, 800, 600),
      badge: "Same-day"
    },
    {
      id: "vet-vaccine",
      name: "Home Vaccination Visit",
      petType: ["cats", "dogs"],
      price: 1500,
      durationMin: 45,
      durationText: "45 min",
      description: "A licensed vet comes to you, checks the pet and gives the annual vaccine. Vaccine cost is included.",
      image: px(6235650, 800, 600),
      badge: ""
    },
    {
      id: "boarding-day",
      name: "Day Boarding",
      petType: ["cats", "dogs"],
      price: 900,
      durationMin: 1440,
      durationText: "Full day",
      description: "A calm, air-conditioned day stay with three play sessions, two meals and photo updates on WhatsApp. Drop off after 8 am.",
      image: px(5938110, 800, 600),
      badge: ""
    },
    {
      id: "training-puppy",
      name: "Puppy Training Session",
      petType: ["dogs"],
      price: 2500,
      durationMin: 60,
      durationText: "60 min",
      description: "A one-to-one session at the shop for sit, stay, recall and loose-lead walking. Includes a simple practice plan for home.",
      image: px(10013055, 800, 600),
      badge: "New"
    }
  ];

  window.BUNDLES = [
    {
      id: "essentials",
      name: "Essentials Box",
      price: 2400,
      cadence: "month",
      description: "Food, treats and litter for one cat or a small dog, delivered on the same date every month.",
      includes: ["1 × 3 kg adult food", "1 × 500 g treats", "1 × 5 kg litter"],
      image: px(34952079, 700, 500),
      badge: "Most popular"
    },
    {
      id: "groom-glow",
      name: "Groom & Glow",
      price: 3900,
      cadence: "month",
      description: "A monthly groom plus the products your groomer actually uses, so the coat stays soft between visits.",
      includes: ["1 × full groom", "1 × shampoo", "1 × de-shedding brush"],
      image: px(19145894, 700, 500),
      badge: ""
    },
    {
      id: "complete-care",
      name: "Complete Care",
      price: 6500,
      cadence: "month",
      description: "The full routine for one pet: food and litter delivered, a groom and a vet check every month.",
      includes: ["Food & litter", "1 × full groom", "1 × vet health check"],
      image: px(8434641, 700, 500),
      badge: "Best value"
    }
  ];

  window.TIPS = [
    {
      id: "bath-time",
      title: "Bath time without the drama",
      excerpt: "Five calm-first steps that turn a wrestling match into a fifteen-minute routine.",
      tag: "Grooming",
      mins: 4,
      image: px(6131161, 900, 600),
      body: [
        "Run the water before your pet comes into the bathroom. The sound is usually scarier than the water itself, and a calm room sets the tone.",
        "Use a non-slip mat, keep one hand gently on the chest, and wash from the neck down. Ears and eyes stay dry — a damp cotton pad is enough for the face.",
        "Rinse twice. Shampoo left in the coat is the most common reason a pet scratches for two days afterwards.",
        "Towel dry, then blow-dry on the lowest heat with the nozzle moving constantly. For cats, stop while they are still relaxed rather than waiting for the first swipe.",
        "Finish with a treat and a quiet room. The next bath will be easier because this one ended well."
      ]
    },
    {
      id: "monsoon-paws",
      title: "Monsoon paw care, Dhaka edition",
      excerpt: "Wet streets, hidden glass and the paw-wiping routine that actually works.",
      tag: "Health",
      mins: 3,
      image: px(19145872, 900, 600),
      body: [
        "After every rainy walk, rinse the paws with plain water before wiping. Street water carries more than mud, and drying without rinsing traps it against the skin.",
        "Check between the toes for small stones and glass. If you find a cut, clean with saline and call the vet rather than reaching for antiseptic cream.",
        "Dry the paw pads and the space between the toes with a soft towel. Fungal infections love a damp paw in a humid city.",
        "Trim the fur between the pads if it touches the ground — it holds water and makes floors slippery for older pets.",
        "Keep a small towel and a bottle of water by the door during monsoon. Two minutes at the door saves a week of licking."
      ]
    },
    {
      id: "new-kitten",
      title: "The first week with a new kitten",
      excerpt: "One quiet room, one safe corner, and a schedule that builds trust fast.",
      tag: "New pet",
      mins: 5,
      image: px(32557420, 900, 600),
      body: [
        "Start in one room. A new kitten does not need the whole flat on day one — it needs a litter tray, food, water and a hiding place within a few steps.",
        "Let the kitten come to you. Sit on the floor, talk softly and offer a treat from an open hand. Forcing a cuddle on day two usually costs you a week.",
        "Keep meals at the same times every day. Predictability is the fastest way to make a small animal feel safe.",
        "Book a vet visit in the first week for a general check, deworming and a vaccination plan. Bring the stool sample if your vet asks for one.",
        "Introduce other pets through a closed door first: swap blankets so they learn each other's smell before they meet face to face."
      ]
    },
    {
      id: "clear-water",
      title: "Clear water, happy fish",
      excerpt: "Why your tank turns green, and the weekly ten-minute routine that prevents it.",
      tag: "Aquarium",
      mins: 3,
      image: px(8585895, 900, 600),
      body: [
        "Feed less than you think. Anything the fish do not finish in two minutes becomes the algae's next meal.",
        "Change 20% of the water every week with de-chlorinated water at the same temperature. Big sudden changes stress fish more than small regular ones.",
        "Rinse the filter sponge in tank water, never under the tap. Tap water kills the bacteria that keep the tank healthy.",
        "Keep the tank out of direct sunlight. Six hours of afternoon sun in Dhaka will turn any tank green, no matter how good the filter is.",
        "Add a small group of snails or otocinclus if algae keeps returning, and clean the glass with a dedicated sponge — not the kitchen one."
      ]
    }
  ];

  window.REVIEWS = [
    {
      id: "r1",
      name: "Nusrat Jahan",
      area: "Banani, Dhaka",
      avatar: "https://i.pravatar.cc/120?img=32",
      petName: "Mishti",
      petType: "Cat",
      photo: px(866496, 300, 300),
      rating: 5,
      text: "Mishti is picky about food and impossible about beds, but she finished the kitten kibble and moved into the cave bed on day one. Delivery reached Banani before lunch."
    },
    {
      id: "r2",
      name: "Tanvir Ahmed",
      area: "Dhanmondi, Dhaka",
      avatar: "https://i.pravatar.cc/120?img=12",
      petName: "Bruno",
      petType: "Dog",
      photo: px(11110982, 300, 300),
      rating: 5,
      text: "Booked a full groom for Bruno on WhatsApp at 10 am and picked him up smelling like a garden by 1 pm. The team sent photos halfway through, which I did not know I needed."
    },
    {
      id: "r3",
      name: "Farhana Akter",
      area: "Uttara, Dhaka",
      avatar: "https://i.pravatar.cc/120?img=45",
      petName: "Tia",
      petType: "Bird",
      photo: px(31491300, 300, 300),
      rating: 5,
      text: "The seed mix is clean — no dust, no husk, no surprise. Tia took to the millet sticks immediately and now steps onto my finger for one, so the taming advice worked."
    },
    {
      id: "r4",
      name: "Rifat Hasan",
      area: "Gulshan, Dhaka",
      avatar: "https://i.pravatar.cc/120?img=60",
      petName: "Neel",
      petType: "Fish",
      photo: px(9954211, 300, 300),
      rating: 4,
      text: "The 30 L starter kit was genuinely complete, down to the thermometer. I wish the guide had a bigger section on cycling, but a quick call to the shop sorted it."
    },
    {
      id: "r5",
      name: "Sabrina Chowdhury",
      area: "Mohammadpur, Dhaka",
      avatar: "https://i.pravatar.cc/120?img=68",
      petName: "Cocoa",
      petType: "Dog",
      photo: px(5942483, 300, 300),
      rating: 5,
      text: "Cocoa destroys most plush toys in an afternoon. The monkey has survived two weeks and the rope toy is still in one piece. Cash on delivery, no fuss."
    },
    {
      id: "r6",
      name: "Imran Kabir",
      area: "Bashundhara, Dhaka",
      avatar: "https://i.pravatar.cc/120?img=15",
      petName: "Luna",
      petType: "Cat",
      photo: px(14263216, 300, 300),
      rating: 5,
      text: "The vet came home for Luna's vaccine and spent fifteen minutes answering my questions about her teeth. Proper follow-up message the next day too."
    }
  ];

  window.FAQS = [
    {
      q: "How do I place an order?",
      a: "Add what you need to the bag and go to checkout. You fill in your address, choose inside or outside Dhaka, and press the WhatsApp button. Your order appears in WhatsApp with a reference number; press send and we confirm stock, delivery and payment there."
    },
    {
      q: "What are the delivery charges and timings?",
      a: "Delivery is ৳70 inside Dhaka and ৳150 outside Dhaka. Orders inside Dhaka usually arrive the next day; outside Dhaka takes 2–4 working days through our courier. Everything is cash on delivery."
    },
    {
      q: "Can I return food or opened items?",
      a: "Unopened food, litter and accessories can be returned within 7 days if the seal is intact and the packaging is undamaged. Opened food, treats and grooming products cannot be returned for hygiene reasons. If something arrives damaged, send us a photo on WhatsApp and we will replace it."
    },
    {
      q: "Do you sell pets or take pets for adoption?",
      a: "We do not sell animals. We support a small network of foster homes in Dhaka and share adoption notices on WhatsApp when we can. Come by the shop for a chat if you are thinking of adopting — we will help you prepare the basics."
    },
    {
      q: "How do grooming and vet appointments work?",
      a: "Use the care page to request a slot. Choose the service, your pet, a date and a time window, then send the request on WhatsApp. Grooming happens at the shop in Banani; vet checks can be at the shop or at home. We confirm the exact time on WhatsApp."
    },
    {
      q: "Which payment methods do you accept?",
      a: "Cash on delivery for online orders. For shop visits and appointments you can also pay with bKash or Nagad. Nothing is charged on this website — the WhatsApp message is only a request."
    }
  ];
})();
