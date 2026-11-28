// Word banks.
//
// Groups are filed under a CATEGORY. The category is shown to every player as a
// gentle hint (e.g. "Sapporo" could be a city or a beer; the category says Drink).
// Keep categories broad so they never narrow things down much. Use one of:
//   Food, Drink, Brand, Place, Animal, Nature, Person, Character, Object, Transport, Activity, Event
//
// Each group is a list of 2+ words that are the SAME KIND OF THING (two beers, three
// convenience stores, three cleaning products...), so most true statements about one
// also fit the others. Every word in a group must pair well with every other word in
// it: a game picks two different words from one group at random, one for the crew
// and one for the oddball, and either can land on either side.
//
// COMMON_GROUPS are everyday things that work anywhere and are used in every region.
// Each region adds its own local groups on top. A word should appear only once across
// COMMON_GROUPS plus any single region's groups.
//
// To add a region, add another entry to WORD_PACKS with a label, flag and groups; it
// shows up in the region picker automatically.

window.COMMON_GROUPS = {
  Food: [
    ['Lobster', 'Crab', 'Shrimp'],
    ['Ketchup', 'Mayo', 'Mustard'],
    ['Salt', 'Pepper', 'Sugar'],
    ['Cheese', 'Butter', 'Yoghurt'],
    ['Mozzarella', 'Parmesan', 'Cheddar'],
    ['Ice cream', 'Frozen yoghurt', 'Sorbet'],
    ['Pizza', 'Pasta', 'Lasagne'],
    ['Strawberry', 'Raspberry', 'Cherry'],
  ],
  Drink: [
    ['Tea', 'Coffee', 'Hot chocolate'],
    ['Sprite', '7 Up', 'Ginger ale'],
    ['Vodka', 'Gin', 'White rum'],
    ['Whisky', 'Dark rum', 'Brandy'],
    ['Lager', 'Ale', 'Stout'],
    ['Soy milk', 'Oat milk', 'Almond milk'],
  ],
  Brand: [
    ['macOS', 'Windows', 'Linux'],
    ['iPhone', 'Android phone'],
    ['PlayStation', 'Xbox', 'Nintendo Switch'],
    ['Netflix', 'YouTube', 'Disney+'],
    ['Canon', 'Nikon', 'Fujifilm'],
  ],
  Place: [
    ['Hospital', 'Clinic', 'Pharmacy'],
    ['Airport', 'Train station', 'Bus station'],
    ['Library', 'Museum', 'Art gallery'],
    ['Beach', 'Swimming pool', 'Waterpark'],
  ],
  Animal: [
    ['Dog', 'Wolf'],
    ['Sheep', 'Goat', 'Alpaca'],
    ['Tiger', 'Lion', 'Leopard'],
    ['Chicken', 'Duck', 'Turkey'],
    ['Shark', 'Whale', 'Dolphin'],
    ['Ant', 'Bee', 'Butterfly'],
  ],
  Nature: [
    ['Rose', 'Jasmine', 'Lavender'],
    ['Leaf', 'Flower'],
    ['Rain', 'Snow', 'Hail'],
  ],
  Person: [
    ['Doctor', 'Nurse', 'Dentist'],
    ['Pilot', 'Train driver', 'Ship captain'],
    ['Taxi driver', 'Bus driver', 'Delivery driver'],
    ['Actor', 'Film director', 'Stunt double'],
    ['Singer', 'Dancer', 'Rapper'],
    ['Teacher', 'Tutor', 'Coach'],
  ],
  Character: [
    ['Pikachu', 'Jigglypuff', 'Eevee'],
    ['Mario', 'Luigi', 'Yoshi'],
    ['Mickey Mouse', 'Donald Duck', 'Goofy'],
  ],
  Object: [
    ['Shampoo', 'Conditioner', 'Body wash'],
    ['Toothbrush', 'Floss', 'Mouthwash'],
    ['Fridge', 'Freezer'],
    ['Microwave', 'Oven', 'Toaster'],
    ['Pan', 'Pot', 'Wok'],
    ['Spoon', 'Fork'],
    ['Toothpick', 'Chopsticks', 'Skewer'],
    ['Teapot', 'Kettle'],
    ['Teacup', 'Mug', 'Glass'],
    ['Sofa', 'Armchair', 'Beanbag'],
    ['Pen', 'Pencil', 'Marker'],
    ['Folder', 'Binder', 'Notebook'],
    ['Scissors', 'Stapler', 'Hole punch'],
    ['Backpack', 'Handbag', 'Suitcase'],
    ['Sweater', 'Cardigan', 'Hoodie'],
    ['Hat', 'Cap', 'Beanie'],
    ['Computer mouse', 'Keyboard', 'Trackpad'],
    ['Guitar', 'Bass guitar', 'Ukulele'],
  ],
  Transport: [
    ['Airplane', 'Helicopter', 'Hot air balloon'],
  ],
  Activity: [
    ['Ping-pong', 'Badminton', 'Tennis'],
  ],
  Event: [
    ['Wedding', 'Birthday party', 'Graduation'],
  ],
};

window.WORD_PACKS = {
  UK: {
    label: 'UK',
    flag: '🇬🇧',
    groups: {
      Food: [
        ['Fish and chips', 'Sunday roast', 'Full English'],
        ['Bangers and mash', "Shepherd's pie", 'Toad in the hole'],
        ['Chips', 'Crisps'],
        ['Toast', 'Waffle', 'Crumpet'],
        ['Scone', 'Teacake', 'Hot cross bun'],
        ['Pancake', 'Crêpe'],
        ['Bagel', 'Croissant'],
        ['Cupcake', 'Muffin', 'Brownie'],
        ['Lemon', 'Lime', 'Orange'],
        ['Biscuit', 'Shortbread', 'Flapjack'],
        ['Jam', 'Marmalade', 'Honey'],
        ['Custard', 'Cream'],
        ['Carrot', 'Parsnip', 'Turnip'],
      ],
      Drink: [
        ['Coke', 'Pepsi', 'Irn-Bru'],
      ],
      Brand: [
        ['Tesco', "Sainsbury's", 'Asda', 'Aldi'],
        ['Waitrose', 'M&S Food'],
        ['Costa', 'Starbucks', 'Caffè Nero'],
        ['Greggs', 'Pret'],
        ["Nando's", 'Wagamama', 'Pizza Express'],
        ['Boots', 'Superdrug'],
        ["McDonald's", 'Burger King', 'KFC'],
        ['Uniqlo', 'H&M', 'Zara'],
      ],
      Place: [
        ['London', 'Manchester', 'Edinburgh'],
        ['Castle', 'Palace', 'Cathedral'],
        ['Pub', 'Bar', 'Nightclub'],
      ],
      Animal: [
        ['Fox', 'Badger', 'Hedgehog'],
        ['Pigeon', 'Seagull', 'Robin'],
      ],
      Person: [
        ['Headteacher', 'Teaching assistant'],
      ],
      Object: [
        ['Umbrella', 'Raincoat', 'Wellies'],
        ['Trainers', 'Flip-flops', 'Sandals'],
        ['Fiver', 'Tenner', 'Pound coin'],
      ],
      Transport: [
        ['Tube', 'Train', 'Bus'],
      ],
      Activity: [
        ['Football', 'Rugby', 'Cricket'],
      ],
      Event: [
        ['Christmas', 'Easter', 'Bonfire Night'],
      ],
    },
  },

  US: {
    label: 'US',
    flag: '🇺🇸',
    groups: {
      Food: [
        ['Taco', 'Burrito', 'Quesadilla'],
        ['Hot dog', 'Burger', 'Corn dog'],
        ['Pancake', 'Waffle', 'French toast'],
        ['Bagel', 'Donut', 'Pretzel'],
        ['Croissant', 'Cinnamon roll', 'Danish'],
        ['Lemon', 'Lime', 'Orange'],
        ['Mac and cheese', 'Grilled cheese'],
        ['Peanut butter', 'Jelly', 'Nutella'],
        ['Ranch', 'BBQ sauce', 'Honey mustard'],
        ['Cookie', 'Brownie', 'Cupcake'],
      ],
      Drink: [
        ['Coke', 'Pepsi', 'Dr Pepper', 'Root beer'],
        ['Soda', 'Lemonade', 'Iced tea'],
      ],
      Brand: [
        ['Walmart', 'Target', 'Costco'],
        ['Starbucks', "Dunkin'"],
        ["McDonald's", 'Burger King', "Wendy's"],
        ['KFC', 'Popeyes', 'Chick-fil-A'],
        ['In-N-Out', 'Five Guys', 'Shake Shack'],
        ['Taco Bell', 'Chipotle'],
        ["Domino's", 'Pizza Hut', "Papa John's"],
        ['Uniqlo', 'H&M', 'Zara'],
      ],
      Place: [
        ['New York', 'Los Angeles', 'Chicago'],
        ['Grand Canyon', 'Yellowstone', 'Yosemite'],
      ],
      Animal: [
        ['Raccoon', 'Possum', 'Skunk'],
        ['Squirrel', 'Chipmunk'],
      ],
      Person: [
        ['Principal', 'Guidance counselor'],
      ],
      Object: [
        ['Sneakers', 'Sandals', 'Boots'],
        ['Raincoat', 'Umbrella', 'Poncho'],
        ['Quarter', 'Dime', 'Nickel'],
      ],
      Transport: [
        ['Pickup truck', 'SUV', 'Minivan'],
      ],
      Activity: [
        ['Football', 'Baseball', 'Basketball', 'Hockey'],
      ],
      Event: [
        ['Halloween', 'Christmas', 'Easter'],
        ['Thanksgiving', 'Fourth of July'],
      ],
    },
  },

  JP: {
    label: 'Japan',
    flag: '🇯🇵',
    groups: {
      Food: [
        ['Ramen', 'Udon', 'Soba'],
        ['Sashimi', 'Nigiri', 'Maki roll'],
        ['Gari (pickled ginger)', 'Wasabi'],
        ['Castella', 'Baumkuchen', 'Dorayaki'],
        ['Mochi', 'Dango', 'Daifuku'],
        ['Tempura', 'Tonkatsu', 'Karaage', 'Korokke (croquette)'],
        ['Edamame', 'Natto'],
        ['Melonpan', 'Anpan', 'Curry pan'],
        ['Orange (fruit)', 'Yuzu', 'Mikan'],
        ['Carrot', 'Daikon'],
        ['Pocky', 'Pretz', 'Kit Kat'],
        ['Pancake', 'Waffle', 'Crêpe'],
        ['Toast', 'Bagel', 'Croissant'],
        ['Cupcake', 'Muffin', 'Brownie'],
        ['Lemon', 'Lime'],
      ],
      Drink: [
        ['Asahi', 'Kirin', 'Sapporo', 'Orion'],
        ['Milk', 'Yakult', 'Calpis'],
        ['Matcha', 'Hojicha', 'Sencha'],
      ],
      Brand: [
        ['7-Eleven', 'FamilyMart', 'Lawson'],
        ['Yoshinoya', 'Matsuya', 'Sukiya'],
        ['Ichiran', 'Ippudo', 'Ajisen Ramen'],
        ['Sushiro', 'Kura Sushi', 'Genki Sushi'],
        ['MOS Burger', 'Freshness Burger', 'Lotteria'],
        ['Uniqlo', 'Muji', 'Daiso'],
        ['H&M', 'Zara', 'GU'],
        ['Toyota', 'Honda', 'Nissan', 'Mitsubishi'],
        ["McDonald's", 'Burger King', 'KFC'],
      ],
      Place: [
        ['Tokyo', 'Kyoto', 'Osaka'],
        ['Shibuya', 'Shinjuku', 'Harajuku'],
        ['Onsen', 'Sento'],
        ['Shrine', 'Temple'],
        ['Mount Fuji', 'Tokyo Tower', 'Tokyo Skytree'],
      ],
      Person: [
        ['Ninja', 'Samurai', 'Shogun'],
      ],
      Character: [
        ['Doraemon', 'Chibi Maruko-chan', 'Crayon Shin-chan'],
        ['Rilakkuma', 'Gudetama', 'Sumikko Gurashi'],
        ['Hello Kitty', 'My Melody', 'Kuromi'],
      ],
      Object: [
        ['Suica', 'Pasmo', 'ICOCA'],
        ['Kimono', 'Yukata', 'Jinbei'],
        ['Raincoat', 'Umbrella', 'Poncho'],
      ],
      Activity: [
        ['Go', 'Shogi'],
        ['Sumo', 'Judo', 'Karate'],
      ],
    },
  },

  HK: {
    label: 'Hong Kong',
    flag: '🇭🇰',
    groups: {
      Food: [
        ['Har gow', 'Siu mai', 'Cheung fun'],
        ['Egg tart', 'Pineapple bun', 'Cocktail bun'],
        ['Char siu', 'Roast goose', 'Siu yuk'],
        ['Wonton noodles', 'Fishball noodles', 'Beef brisket noodles'],
        ['Egg waffle', 'Curry fishball', 'Stinky tofu'],
        ['Mooncake', 'Rice dumpling', 'Turnip cake'],
        ['Pancake', 'Waffle', 'Crêpe'],
        ['Toast', 'Bagel', 'Croissant'],
        ['Cupcake', 'Muffin', 'Brownie'],
        ['Lemon', 'Lime', 'Orange'],
      ],
      Drink: [
        ['Milk tea', 'Yuenyeung', 'Lemon tea'],
      ],
      Brand: [
        ['7-Eleven', 'Circle K'],
        ['Wellcome', 'ParknShop', 'Market Place'],
        ['Mannings', 'Watsons'],
        ['Café de Coral', "Maxim's", 'Fairwood'],
        ['Ichiran', 'Ippudo', 'Ajisen Ramen'],
        ['Sushiro', 'Genki Sushi'],
        ["McDonald's", 'Burger King', 'KFC'],
        ['Uniqlo', 'H&M', 'Zara'],
      ],
      Place: [
        ['Cha chaan teng', 'Dai pai dong'],
        ['Mong Kok', 'Causeway Bay', 'Tsim Sha Tsui'],
        ['Victoria Peak', 'Lion Rock', "Dragon's Back"],
        ['Ocean Park', 'Disneyland'],
      ],
      Nature: [
        ['Typhoon', 'Black rainstorm'],
      ],
      Character: [
        ['Doraemon', 'Chibi Maruko-chan', 'Crayon Shin-chan'],
        ['Hello Kitty', 'My Melody', 'Kuromi'],
      ],
      Object: [
        ['Raincoat', 'Umbrella', 'Poncho'],
      ],
      Transport: [
        ['MTR', 'Minibus', 'Double-decker bus'],
        ['Star Ferry', 'Ding ding tram'],
      ],
      Activity: [
        ['Mahjong', 'Big two'],
      ],
      Event: [
        ['Chinese New Year', 'Mid-Autumn Festival', 'Dragon Boat Festival'],
      ],
    },
  },
};
