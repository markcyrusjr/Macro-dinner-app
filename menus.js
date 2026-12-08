/* Restaurant meal data.
   Verification (v:true) = numbers checked against the chain's official nutrition source in Dec 2026: Chipotle, Chick-fil-A.
   All other chains: compiled from published nutrition values but NOT re-checked (shown as "Est." in the app).
   CHAINS: menu items with calories / protein / carbs / fat as published by each chain's US nutrition info
   (compiled values; standard build/recipe, approximate, chains change menus and recipes).
   Item: [name, kcal, protein g, carbs g, fat g, "s" if it is a side that can be paired with a main]
   CUISINE_MEALS: typical restaurant portions for local (non-chain) places, estimated from comparable
   published meals. Always shown with an "Estimate" label. */
(function (root) {
var CHAINS = [
{ id:"chipotle", name:"Chipotle", v:true, src:"chipotle.com US Nutrition Facts (Oct 2024 chart, fetched Dec 2026)", a:["chipotle","chipotle mexican grill"], items:[
  ["Chips & Guacamole",770,9,81,47],["Chips & Fresh Tomato Salsa",565,7,77,25],["Side of Guacamole (4 oz)",230,2,8,22,"s"],["Side of Queso Blanco (4 oz)",240,10,7,18,"s"] ],
  build:{ groups:[
    [["Burrito Bowl",0,0,0,0],["Burrito",320,8,50,9],["Salad",15,1,3,0],["3 Soft Flour Tacos",240,6,39,7.5],["3 Crispy Corn Tacos",210,3,30,9]],
    [["Chicken",180,32,0,7],["Steak",150,21,1,6],["Barbacoa",170,24,2,7],["Carnitas",210,23,0,12],["Sofritas",150,8,9,10],["Double Chicken",360,64,0,14],["Double Steak",300,42,2,12],["Chicken + Steak",330,53,1,13]],
    [["white rice",210,4,40,4],["brown rice",210,4,36,6],["light white rice",100,2,20,2],["",0,0,0,0]],
    [["black beans",130,8,22,1.5],["pinto beans",130,8,21,1.5],["",0,0,0,0]],
    [["fajita veggies, tomato salsa, lettuce",50,1,10,0],["fajita veggies, tomato salsa, lettuce, cheese",160,7,11,8],["fajita veggies, tomato salsa, lettuce, sour cream",160,3,12,9],
     ["fajita veggies, tomato salsa, lettuce, guacamole",280,3,18,22],["fajita veggies, corn salsa, lettuce, cheese",215,10,22,9.5],["tomato salsa, cheese, sour cream, lettuce",250,8,8,17],["tomato salsa, lettuce, queso",155,5,9,9]] ] } },
{ id:"chickfila", name:"Chick-fil-A", v:true, src:"chick-fil-a.com/nutrition-allergens (fetched Dec 2026)", a:["chick fil a","chickfila","chick-fil-a"], items:[
  ["Grilled Chicken Sandwich",390,28,45,11],["Chick-fil-A Chicken Sandwich",420,29,41,16],["Spicy Chicken Sandwich",450,28,44,18],
  ["Chick-fil-A Deluxe Sandwich",490,32,43,21],["Chick-fil-A Deluxe Sandwich (no cheese)",430,29,42,16],["Spicy Deluxe Sandwich",540,34,46,24],
  ["Grilled Chicken Club Sandwich",520,37,45,22],["Grilled Chicken Club Sandwich (no cheese)",440,31,45,15],
  ["8-ct Grilled Nuggets",130,25,1,3],["12-ct Grilled Nuggets",200,38,2,4.5],["8-ct Chick-fil-A Nuggets",250,27,11,11],["12-ct Chick-fil-A Nuggets",380,40,16,17],
  ["3-ct Chick-n-Strips",310,29,16,14],["4-ct Chick-n-Strips",410,39,22,19],["Cool Wrap",660,43,32,45],
  ["Cobb Salad with Grilled Filet",600,35,16,44],["Cobb Salad with Grilled Nuggets",630,39,16,45],["Spicy Southwest Salad with Grilled Filet",680,35,26,48],
  ["Market Salad with Grilled Filet",550,28,42,31],["Market Salad with Grilled Nuggets",570,32,41,32],["Egg White Grill",300,27,29,8],
  ["Bowl of Chicken Noodle Soup",320,20,42,8],
  ["Fruit Cup (medium)",70,1,16,0,"s"],["Kale Crunch Side",170,4,13,12,"s"],["Waffle Potato Fries (small)",320,4,35,19,"s"],["Waffle Potato Fries (medium)",420,5,45,24,"s"],
  ["Cup of Chicken Noodle Soup",190,11,27,4.5,"s"],["Chicken Tortilla Soup",350,25,39,11,"s"],["Mac & Cheese (small)",270,12,17,17,"s"] ]},
{ id:"mcdonalds", name:"McDonald's", a:["mcdonalds","mc donalds"], items:[["McChicken",400,14,39,21],["McCrispy",470,26,46,20],["Cheeseburger",300,15,32,13],["6-pc Chicken McNuggets",250,14,15,15],["Double Cheeseburger",450,25,34,24],["Medium Fries",320,5,43,15,"s"],["4-pc Chicken McNuggets",170,9,10,10,"s"],
  ["Big Mac",590,25,46,34],["Quarter Pounder with Cheese",520,30,42,26],["McDouble",400,22,33,20],
  ["10-pc Chicken McNuggets",410,23,25,24],["Filet-O-Fish",390,16,38,19],["Hamburger",250,12,31,9],
  ["Double Quarter Pounder with Cheese",740,48,43,42],
  ["Small Fries",230,3,30,11,"s"],["Apple Slices",15,0,4,0,"s"] ]},
{ id:"wendys", name:"Wendy's", a:["wendys"], items:[["Dave's Double",850,51,40,55],["Spicy Chicken Sandwich",500,28,50,20],["10-pc Nuggets",450,22,26,29],["Parmesan Caesar Salad (full, with dressing)",440,40,13,26],["Baked Potato with Chili & Cheese",500,19,72,15,"s"],["Side Caesar Salad",70,5,2,5,"s"],
  ["Dave's Single",590,30,39,34],["Jr. Cheeseburger",290,15,26,13],["Classic Chicken Sandwich",490,29,49,20],
  ["Grilled Chicken Wrap",420,27,37,18],["Large Chili",370,25,34,15],["Small Chili",250,17,23,10,"s"],
  ["Plain Baked Potato",270,7,61,0,"s"],["Apple Bites",35,0,8,0,"s"] ]},
{ id:"tacobell", name:"Taco Bell", pairs:true, a:["taco bell"], items:[["Chicken Soft Taco",160,12,15,5],["Soft Taco (beef)",180,9,18,9],["Cheesy Bean & Rice Burrito",420,9,55,17],["Crunchwrap Supreme",530,16,71,21],["Veggie Power Menu Bowl",410,11,52,17],["Steak Quesadilla",520,26,37,28],
  ["Chicken Power Menu Bowl",470,26,50,19],["3 Chicken Soft Tacos",480,36,45,15],["2 Chicken Soft Tacos",320,24,30,10],
  ["Chicken Quesadilla",520,27,38,27],["Bean Burrito",350,13,55,9],["Burrito Supreme (Beef)",390,16,51,14],
  ["Crunchy Taco",170,8,13,10,"s"],["Black Beans & Rice",170,4,30,4,"s"] ]},
{ id:"subway", name:"Subway", a:["subway"], items:[
  ["Footlong Oven Roasted Turkey on Multigrain (veggies, no mayo)",560,40,84,8],["Footlong Rotisserie-Style Chicken on Multigrain (veggies, no mayo)",640,54,80,12],
  ["Footlong Steak & Cheese",720,52,80,22],["6\" Tuna",450,19,38,25],["6\" Italian B.M.T.",410,19,40,19],["6\" Spicy Italian",470,19,39,26],["Apple Slices",35,0,9,0,"s"] ],
  build:{ groups:[
    [["6\" Multigrain",210,8,36,3],["6\" Italian (white)",200,7,36,2.5],["Wrap",290,8,48,8],["Protein Bowl",0,0,0,0]],
    [["oven roasted turkey",60,10,2,1],["rotisserie-style chicken",90,16,0,2.5],["grilled chicken",80,16,1,2],["steak",110,15,2,4],["black forest ham",60,9,2,1.5],["roast beef",80,13,1,2],
     ["double turkey",120,20,4,2],["double chicken",180,32,0,5],["double steak",220,30,4,8]],
    [["",0,0,0,0],["provolone",50,4,0,4],["american cheese",40,2,1,3.5]],
    [["all veggies",25,1,5,0]],
    [["mustard",5,0,0,0],["sweet onion teriyaki",40,0,9,0],["light mayo",50,0,1,5],["",0,0,0,0]] ] } },
{ id:"panera", name:"Panera Bread", a:["panera","panera bread"], items:[["Bowl of Chicken Noodle Soup",180,12,22,5],["Baja Bowl with Chicken",690,40,63,30],["Chipotle Chicken Avocado Melt (whole)",980,51,82,48],["Half Mediterranean Veggie Sandwich",310,10,48,9],["Half Fuji Apple Salad with Chicken",280,17,18,16],["Half Green Goddess Cobb with Chicken",270,21,14,15],["Side Greek Salad",200,3,9,18,"s"],
  ["Mediterranean Bowl with Chicken",640,38,57,28],["Green Goddess Cobb Salad with Chicken",530,41,27,30],
  ["Fuji Apple Salad with Chicken",570,35,35,32],["Teriyaki Chicken & Broccoli Bowl",690,36,94,19],
  ["Half Turkey & Cheddar Sandwich",430,25,39,18],["Cup of Chicken Noodle Soup",120,8,14,3,"s"],["Apple",80,0,21,0,"s"] ]},
{ id:"sweetgreen", name:"Sweetgreen", a:["sweetgreen"], items:[
  ["Harvest Bowl",715,35,64,37],["Kale Caesar (with chicken)",450,38,20,26],["Chicken Pesto Parm",530,38,37,27],["Guacamole Greens",545,31,33,34],
  ["Crispy Rice Bowl",650,32,62,30],["Fish Taco Bowl",620,33,52,31],["Hummus Crunch",590,18,50,36] ],
  build:{ groups:[
    [["Greens",20,2,3,0],["Warm Wild Rice",220,5,42,4],["Warm Quinoa",170,6,29,3],["Greens + Wild Rice",120,3,22,2]],
    [["blackened chicken",220,30,2,10],["roasted chicken",180,26,1,8],["roasted tofu",150,12,4,10],["salmon",250,26,0,16],["double chicken",440,60,4,20]],
    [["tomatoes, cucumbers, shredded cabbage",30,1,6,0],["roasted sweet potatoes, tomatoes",120,2,22,3],["avocado, tomatoes",140,2,8,12],["parmesan crisp, tomatoes",110,6,4,8]],
    [["balsamic vinaigrette",110,0,3,11],["lime cilantro jalapeño vinaigrette",110,0,3,11],["pesto vinaigrette",130,0,1,14],["",0,0,0,0]] ] } },
{ id:"cava", name:"Cava", a:["cava","cava grill"], items:[
  ["Greek Salad with Grilled Chicken (curated)",500,40,22,29],["Harissa Avocado Bowl",800,40,60,45],["Chicken + Rice Bowl (curated)",660,46,58,27],
  ["Side Pita",230,7,40,5,"s"],["Side of Hummus",140,4,8,10,"s"] ],
  build:{ groups:[
    [["Greens Bowl",20,2,3,0],["Saffron Rice Bowl",290,5,53,6],["Greens + Rice Bowl",155,4,28,3],["Brown Rice Bowl",310,6,56,7],["Pita",230,7,40,5]],
    [["grilled chicken",250,27,1,15],["harissa honey chicken",260,27,9,13],["grilled steak",190,22,1,11],["spicy lamb meatballs",300,18,8,22],["falafel",350,7,27,24],["double grilled chicken",500,54,2,30]],
    [["hummus",70,2,4,5],["crazy feta",70,2,1,6],["tzatziki",35,2,2,2.5],["hummus + tzatziki",105,4,6,7.5]],
    [["tomato-cucumber, pickled onion",40,1,7,1],["tomato-cucumber, feta, olives",110,4,8,8]],
    [["lemon herb tahini",70,1,2,7],["",0,0,0,0]] ] } },
{ id:"panda", name:"Panda Express", plates:true, a:["panda express"], items:[
  ["Grilled Teriyaki Chicken",275,33,14,10],["Teriyaki Chicken",340,41,14,13],["The Original Orange Chicken",510,16,53,24],["Hot Orange Chicken",550,17,59,27],
  ["Black Pepper Chicken",280,13,15,19],["Kung Pao Chicken",320,17,15,21],["Mushroom Chicken",220,13,10,14],["String Bean Chicken Breast",210,12,13,12],
  ["Broccoli Beef",150,9,13,7],["Black Pepper Angus Steak",180,19,10,7],["Beijing Beef",480,14,46,27],["Honey Walnut Shrimp",430,13,35,26],
  ["Eggplant Tofu",340,7,23,24],["Super Greens (entree)",90,6,10,3],
  ["Super Greens",130,9,14,4,"s"],["White Steamed Rice",520,10,118,0,"s"],["Chow Mein",600,15,94,23,"s"],["Fried Rice",620,13,101,19,"s"],["Half Rice + Half Super Greens",325,10,66,2,"s"] ]},
{ id:"olivegarden", name:"Olive Garden", a:["olive garden"], items:[["6 oz Sirloin (with broccoli)",310,46,8,11],["Chicken Giardino",620,47,57,22],["Lunch Portion Chicken Parmigiana",620,47,58,22],["Shrimp Fra Diavolo",500,38,61,13],["Zuppa Toscana (bowl)",220,7,15,15,"s"],["Pasta e Fagioli (bowl)",150,8,17,5,"s"],["Breadstick",140,4,25,2.5,"s"],
  ["Herb-Grilled Salmon (with broccoli)",460,45,8,27],["Chicken Margherita",540,68,18,22],["Shrimp Scampi",510,30,48,21],
  ["Lasagna Classico",940,54,56,53],["Chicken Parmigiana",1060,77,88,44],["Minestrone Soup",110,5,17,1,"s"],["House Salad (light dressing)",120,3,12,6,"s"] ]},
{ id:"applebees", name:"Applebee's", a:["applebees","applebees grill bar","applebees neighborhood grill"], items:[["Grilled Chicken Caesar Salad",780,52,23,55],["Chicken Wonton Tacos",630,34,55,30],["8 oz Top Sirloin",500,60,5,25],["Steamed Broccoli",60,4,8,2,"s"],["Side House Salad (no dressing)",120,6,8,8,"s"],
  ["6 oz Top Sirloin with Broccoli",380,46,10,17],["Blackened Cajun Salmon",590,45,30,32],["Grilled Chicken Breast Plate with Broccoli",420,50,14,16],
  ["Classic Burger",920,44,55,58],["Garlic Mashed Potatoes",330,5,30,21,"s"] ]},
{ id:"chilis", name:"Chili's", a:["chilis","chilis grill bar"], items:[["Chicken Fajitas with 3 flour tortillas",850,62,82,30],["Grilled Chicken Salad",510,43,23,28],["Classic Sirloin 10 oz",450,60,0,23],["Steamed Broccoli",50,3,6,2,"s"],["Mashed Potatoes",250,4,30,13,"s"],
  ["6 oz Classic Sirloin with Steamed Broccoli",310,40,9,13],["Grilled Chicken Fajitas (no tortillas)",560,57,30,24],
  ["Ancho Salmon",600,48,30,32],["Margarita Grilled Chicken",650,56,70,17],["Black Beans",120,7,20,1,"s"],["Corn on the Cob",230,5,26,13,"s"] ]},
{ id:"starbucks", name:"Starbucks", a:["starbucks","starbucks coffee"], items:[["Turkey Bacon, Cheddar & Egg White Sandwich",230,17,28,5],["Kale & Mushroom Egg Bites",230,15,11,14],["Chicken Caprese Panini",540,34,54,20],
  ["Eggs & Cheddar Protein Box",460,23,40,24],["Chicken & Quinoa Protein Bowl",420,27,42,17],["Turkey, Provolone & Pesto on Ciabatta",520,30,50,22],
  ["Egg White & Roasted Red Pepper Egg Bites",170,12,11,8,"s"],["Spinach, Feta & Egg White Wrap",290,20,34,8] ]},
{ id:"fiveguys", name:"Five Guys", a:["five guys","five guys burgers and fries"], items:[["Little Cheeseburger",610,27,40,32],["Cheeseburger, Lettuce Wrap",840,47,4,70],["Veggie Sandwich",440,16,60,15],
  ["Little Hamburger (lettuce, tomato, grilled onions)",540,23,40,26],["Hamburger (2 patties)",840,39,39,52],
  ["Little Hamburger, Lettuce Wrap",380,23,4,26],["Grilled Cheese",470,11,41,26],["Little Fries",530,8,72,23,"s"] ]},
{ id:"jerseymikes", name:"Jersey Mike's", a:["jersey mikes","jersey mikes subs"], items:[["Mini #7 Turkey & Provolone",360,21,35,15],["Regular #43 Chipotle Cheese Steak",870,47,59,50],["Regular #8 Club Sub",680,40,62,30],["Chicken Philly Sub in a Tub",420,40,10,25],
  ["Regular #7 Turkey & Provolone (Mike's Way)",620,36,60,26],["Regular #13 Original Italian",770,35,61,41],
  ["Turkey & Provolone Sub in a Tub",380,31,10,24],["Regular Chicken Philly Cheese Steak",660,47,54,27] ]},
{ id:"qdoba", name:"Qdoba", a:["qdoba","qdoba mexican eats","qdoba mexican grill"], items:[
  ["3-Cheese Nachos with Chicken",1100,50,90,60],["Chips & Queso",770,17,72,46,"s"] ],
  build:{ groups:[
    [["Bowl",0,0,0,0],["Burrito",310,9,50,8],["Salad",15,1,3,0],["3 Tacos (soft flour)",270,7,45,7]],
    [["grilled adobo chicken",150,24,1,6],["grilled steak",160,23,2,7],["impossible (plant-based)",210,17,9,12],["double chicken",300,48,2,12]],
    [["cilantro lime rice",190,3,34,4],["brown rice",160,4,30,3],["",0,0,0,0]],
    [["black beans",100,6,18,0.5],["pinto beans",100,6,17,1],["",0,0,0,0]],
    [["pico, lettuce, fajita veggies",45,1,9,0.5],["pico, lettuce, cheese",125,7,6,8],["pico, lettuce, queso",115,5,9,7],["pico, lettuce, guacamole",135,2,11,10],["pico, lettuce, cheese, sour cream",185,8,7,13]] ] } },
{ id:"bww", name:"Buffalo Wild Wings", a:["buffalo wild wings","bdubs","b dubs"], items:[["Naked Tenders (5 pc)",380,58,4,15],["Grilled Chicken Wrap",650,45,52,29],["Chicken Caesar Salad",760,45,23,55],
  ["6 Traditional Wings (dry rub)",430,52,0,24],["10 Traditional Wings (dry rub)",720,86,0,40],["6 Boneless Wings (no sauce)",420,24,32,22],
  ["Grilled Chicken Sandwich (no sauce)",600,45,48,24],["Side Salad (no dressing)",90,4,8,5,"s"],["Celery & Carrots (no dip)",30,1,7,0,"s"] ]},
{ id:"outback", name:"Outback Steakhouse", a:["outback","outback steakhouse"], items:[["8 oz Center-Cut Sirloin",360,52,0,16],["Grilled Shrimp on the Barbie",330,32,17,15],["Ahi Tuna (appetizer)",360,45,24,8],["Side Caesar Salad",280,5,9,25,"s"],
  ["6 oz Victoria's Filet",320,46,0,14],["6 oz Center-Cut Sirloin",270,39,0,12],["Grilled Chicken on the Barbie",420,60,10,13],
  ["Grilled Salmon (7 oz)",500,46,2,34],["Steamed Broccoli",60,4,8,2,"s"],["Plain Baked Potato",300,8,63,1,"s"],["Fresh Seasonal Veggies",100,3,10,6,"s"] ]},
{ id:"texasroadhouse", name:"Texas Roadhouse", a:["texas roadhouse"], items:[["11 oz Sirloin",460,70,0,18],["Grilled Shrimp",270,32,12,10],["Chicken Critters (plain)",650,58,35,30],["House Salad (no dressing)",150,6,9,10,"s"],["Roll (1)",160,4,27,4,"s"],
  ["6 oz Sirloin",250,38,0,10],["8 oz Sirloin",330,51,0,13],["Grilled BBQ Chicken",370,60,13,8],["Grilled Salmon (8 oz)",530,52,2,35],
  ["Green Beans",100,3,10,6,"s"],["Steamed Vegetables",80,3,10,4,"s"],["Plain Baked Potato",290,8,64,0,"s"],["Sweet Potato (plain)",350,5,82,0,"s"] ]},
{ id:"noodles", name:"Noodles & Company", a:["noodles company","noodles and company","noodles co"], items:[["Chicken Noodle Soup (bowl)",350,23,45,8],["Wisconsin Mac & Cheese (small)",530,22,63,20],["Med Salad with Chicken",430,30,22,26],["Buttered Noodles with Chicken (small)",510,32,58,17],
  ["Pesto Cavatappi with Grilled Chicken (regular)",770,46,82,30],["Japanese Pan Noodles with Chicken (regular)",760,41,118,15],
  ["Zucchini Pesto with Grilled Chicken",420,34,23,23],["Spicy Korean Beef Noodles (regular)",770,38,110,20] ]},
{ id:"popeyes", name:"Popeyes", a:["popeyes","popeyes louisiana kitchen"], items:[["Blackened Chicken Sandwich",500,32,47,20],["2-pc Signature Chicken (breast & wing)",650,49,23,40],["Cajun Rice (regular)",170,7,20,7,"s"],["Corn on the Cob",190,4,22,10,"s"],
  ["3-pc Blackened Chicken Tenders",170,26,2,2],["5-pc Blackened Chicken Tenders",280,44,3,4],["Classic Chicken Sandwich",700,28,50,42],
  ["3-pc Classic Tenders",450,35,26,23],["Green Beans (regular)",60,2,7,3,"s"],["Red Beans & Rice (regular)",250,8,30,11,"s"],["Mashed Potatoes & Gravy (regular)",110,2,18,4,"s"] ]},
{ id:"kfc", name:"KFC", a:["kfc","kentucky fried chicken"], items:[["Original Recipe Drumstick",130,12,4,8],["Kentucky Grilled Chicken Thigh",150,17,0,9],["Classic Chicken Sandwich",650,34,49,35],["Mac & Cheese (individual)",170,6,20,7,"s"],["Coleslaw (individual)",170,1,22,9,"s"],
  ["Kentucky Grilled Chicken Breast",210,38,0,7],["2 Kentucky Grilled Chicken Breasts",420,76,0,14],["Original Recipe Chicken Breast",390,39,11,21],
  ["3 Extra Crispy Tenders",420,31,20,24],["Green Beans",25,1,4,0,"s"],["Corn on the Cob",70,2,16,1,"s"],["Mashed Potatoes & Gravy",130,2,19,5,"s"] ]},
{ id:"dominos", name:"Domino's", a:["dominos","dominos pizza"], items:[["2 Slices Medium Thin Crust Pepperoni",460,20,36,26],["Chicken Caesar Salad (no dressing)",200,22,10,9],["8-pc Plain Wings",360,46,0,18],
  ["2 Slices Medium Thin Crust Chicken & Veggie",420,22,36,20],["2 Slices Medium Hand Tossed Cheese",420,17,52,16],
  ["3 Slices Medium Thin Crust Cheese",470,20,42,24],["8-pc Plain Boneless Chicken",360,28,26,16],["Garden Salad (no dressing)",70,4,6,4,"s"] ]},
{ id:"pizzahut", name:"Pizza Hut", a:["pizza hut"], items:[["2 Slices Medium Thin 'N Crispy Veggie Lover's",380,14,44,16],["8 Boneless Wings (naked)",580,32,60,24],
  ["2 Slices Medium Thin 'N Crispy Cheese",400,16,42,18],["2 Slices Medium Hand-Tossed Pepperoni",460,20,50,20],
  ["8 Bone-In Naked Wings",640,68,0,40] ]},
{ id:"burgerking", name:"Burger King", a:["burger king"], items:[["Double Cheeseburger",400,24,27,22],["Royal Crispy Chicken Sandwich",600,29,48,33],["Garden Side Salad",60,3,6,3,"s"],
  ["Whopper Jr.",330,16,28,18],["Whopper",670,31,51,40],["Hamburger",250,13,30,9],["8-pc Chicken Nuggets",380,18,25,23],
  ["Chicken Fries (9 pc)",290,16,21,16],["Small Fries",320,4,43,14,"s"] ]},
{ id:"jimmyjohns", name:"Jimmy John's", a:["jimmy johns"], items:[["#5 Vito (8\")",680,33,53,37],["#9 Italian Night Club Unwich",420,29,6,32],["#11 Country Club (8\")",650,38,55,30],
  ["#4 Turkey Tom (8\")",510,26,49,22],["#4 Turkey Tom Unwich (lettuce wrap)",250,21,7,15],["#6 Veggie (8\")",640,22,52,38],["#2 Big John Unwich",230,22,4,14] ]},
{ id:"firehouse", name:"Firehouse Subs", a:["firehouse subs"], items:[["Medium Hook & Ladder",780,44,74,35],["Medium Grilled Chicken Breast Sub",620,46,62,20],["Firehouse Salad with Grilled Chicken",350,32,14,18],
  ["Medium Turkey Breast Sub (no mayo)",510,35,62,13],["Medium Smokehouse Beef & Cheddar",760,42,64,38],["Hook & Ladder Salad",350,31,13,20] ]},
{ id:"shakeshack", name:"Shake Shack", a:["shake shack"], items:[["Chick'n Shack",550,32,40,30],["Grilled Chicken Shack (when available)",440,38,32,17],["Fries",470,6,63,22,"s"],
  ["Hamburger (single)",370,24,25,20],["ShackBurger (single)",500,29,26,30],["Chicken Bites (6 pc)",300,17,17,18],["Lettuce-Wrapped ShackBurger",360,26,6,27] ]},
{ id:"wingstop", name:"Wingstop", a:["wingstop"], items:[["10 Classic Wings (Plain)",850,80,0,60],["8 Boneless Wings (Plain)",560,32,52,24],["Cajun Fried Corn",280,4,30,17,"s"],
  ["6 Classic Wings (Plain)",510,48,0,36],["8 Classic Wings (Lemon Pepper)",780,64,2,58],["Veggie Sticks",30,1,7,0,"s"] ]},
{ id:"canes", name:"Raising Cane's", a:["raising canes","raising canes chicken fingers"], items:[["Caniac Combo",1870,67,173,99],["Kids Combo (2 fingers, fries)",640,20,50,34],["Coleslaw",160,1,13,11,"s"],["Texas Toast",150,4,20,6,"s"],
  ["The Box Combo (4 fingers, fries, slaw, toast, sauce)",1520,49,140,82],["3 Chicken Fingers (no sauce)",390,37,19,18],["4 Chicken Fingers (no sauce)",520,49,25,24] ]},
{ id:"arbys", name:"Arby's", a:["arbys"], items:[["Roast Turkey Ranch & Bacon Sandwich",800,45,76,35],["Roast Chicken Club",560,34,46,27],["Classic Beef 'n Cheddar",450,23,45,20],["Market Fresh Turkey & Swiss Sandwich",600,32,63,24],
  ["Classic Roast Beef",360,23,37,14],["Roast Turkey & Swiss Wrap",590,35,50,28],["Double Roast Beef",510,38,38,24] ]},
{ id:"elpolloloco", name:"El Pollo Loco", a:["el pollo loco"], items:[["Chicken Avocado Salad",510,39,23,30],["3-pc Fire-Grilled Chicken (breast, leg, thigh)",510,62,1,28],["Chicken Tortilla Soup (small)",150,10,13,7,"s"],["Black Beans (small)",120,7,20,1,"s"],
  ["Double Chicken Bowl",470,53,40,10],["2-pc Fire-Grilled Chicken (breast & wing)",320,49,0,13],["Original Pollo Bowl",540,35,79,9],
  ["Pinto Beans (small)",110,7,18,1,"s"],["Fresh Vegetables (small)",50,2,6,3,"s"] ]},
{ id:"culvers", name:"Culver's", a:["culvers"], items:[["Grilled Reuben Melt",660,36,47,36],["Chicken Tenders (4 pc)",600,41,32,34],["Side Salad (no dressing)",60,3,4,4,"s"],["Mashed Potatoes & Gravy",100,2,15,4,"s"],
  ["Grilled Chicken Sandwich",390,37,38,10],["ButterBurger Single",390,20,38,17],["Cod Filet Sandwich",620,23,62,31],["Steamed Broccoli",35,3,7,0,"s"] ]},
{ id:"jackinthebox", name:"Jack in the Box", a:["jack in the box"], items:[["Chicken Fajita Pita",330,23,33,12],["Jumbo Jack",520,23,39,31],["Grilled Chicken Salad",230,26,10,10],
  ["Grilled Chicken Sandwich",430,31,41,17],["Hamburger",340,16,34,16],["Chicken Teriyaki Bowl",690,26,130,6] ]},
{ id:"dunkin", name:"Dunkin'", a:["dunkin","dunkin donuts"], items:[["Egg White & Veggie Wake-Up Wrap",180,9,15,10],["Chicken Bacon Croissant (seasonal)",560,29,40,32],
  ["Turkey Sausage, Egg & Cheese on English Muffin",450,24,36,23],["Egg & Cheese Wake-Up Wrap",180,7,14,10],["Veggie Egg White Omelet Bites",170,13,10,8] ]},
{ id:"sonic", name:"Sonic Drive-In", a:["sonic","sonic drive in"], items:[["Super Crunch Chicken Strips (3 pc)",400,26,26,22],["Jr. Deluxe Burger",370,15,30,21],["Side Salad",30,1,5,0,"s"],
  ["Grilled Chicken Sandwich",440,32,46,14],["Jr. Burger",330,14,30,17],["Grilled Chicken Wrap",530,30,38,28] ]}
];

var CUISINE_MEALS = {
  american:[
    ["Grilled chicken breast, steamed veggies & baked potato",620,50,60,18],["6 oz sirloin, side salad & veggies",520,45,18,28],["Turkey club on wheat (no mayo) + side salad",650,40,55,28],
    ["Cobb salad with grilled chicken, light dressing",650,45,18,44],["Meatloaf with mashed potatoes & green beans",750,42,55,38],["Grilled salmon with rice & asparagus",680,44,55,28],
    ["Chicken Caesar wrap",600,38,48,28],["Roast turkey dinner with stuffing & vegetables",780,55,70,28],["Shrimp & grits",650,32,60,30],
    ["Turkey burger with side salad",480,36,32,22],["Chicken & vegetable soup with bread",450,32,48,14],["Pulled chicken sandwich with coleslaw",620,42,62,20]],
  burger:[
    ["Single cheeseburger, lettuce-wrapped",450,30,8,33],["Single burger with lettuce & tomato",520,28,40,26],["Grilled chicken sandwich",450,35,42,15],["Single burger + side salad",600,30,45,32],
    ["Turkey burger on wheat + side salad",520,38,40,22],["Double burger",850,55,42,52],["Grilled chicken wrap + side salad",580,40,45,26],
    ["Black bean veggie burger",600,22,70,26],["Single burger, no bun, with steamed veggies",420,32,12,26],["Chicken Caesar salad",600,42,22,38]],
  pizza:[
    ["2 slices thin-crust cheese pizza + side salad",520,22,52,24],["2 slices regular veggie pizza",480,20,60,18],["2 slices thin-crust chicken & veggie",450,26,40,20],["3 slices regular cheese pizza",850,36,100,32],
    ["1 slice regular cheese pizza + side salad",340,16,40,12],["2 slices grilled-chicken pizza",520,34,52,20],["Chicken Parmesan with side of pasta",1100,70,90,48],
    ["Grilled chicken Caesar salad",600,42,22,38],["Stromboli (half) with salad",700,34,70,30],["Cauliflower-crust pizza (2 slices)",380,20,24,22],["2 slices pepperoni pizza",580,26,52,30],["Baked ziti (half portion)",650,28,85,22]],
  italian:[
    ["Grilled chicken with roasted vegetables",500,50,20,24],["Spaghetti marinara with grilled chicken (half portion)",620,42,75,15],["Grilled salmon with vegetables",560,42,15,36],["Chicken piccata with side veggies",620,48,22,36],
    ["Eggplant Parmesan with marinara",680,24,60,38],["Chicken Parmesan with spaghetti",1050,70,95,42],["Pasta primavera with shrimp",700,38,85,22],["Minestrone + grilled chicken",480,45,45,14],
    ["Shrimp scampi (half portion of pasta)",600,36,55,24],["Penne with marinara & meatballs",850,38,90,36],["Baked salmon with vegetables & rice",650,44,50,28],["Lasagna (small portion) + side salad",750,40,60,38]],
  mexican:[
    ["Chicken burrito bowl (rice, beans, salsa, lettuce)",620,45,70,15],["3 grilled chicken tacos on corn tortillas",500,38,45,17],["Steak fajitas (half the tortillas)",720,50,55,32],["Chicken tortilla soup + side salad",420,30,35,17],
    ["Chicken burrito (rice, beans, salsa, cheese)",950,55,110,30],["2 grilled fish tacos",420,30,38,16],["Chicken enchiladas (2) with rice & beans",780,48,70,34],
    ["Carne asada plate (steak, rice, beans)",850,55,75,36],["Shrimp tacos (3) on corn tortillas",480,32,45,18],["Veggie burrito bowl (beans, rice, fajita veggies)",560,18,85,16],
    ["Chicken quesadilla (half) + side salad",640,42,45,32],["Pollo asado plate with beans & rice",720,52,70,24]],
  chinese:[
    ["Steamed chicken & broccoli with brown sauce + 1 cup rice",560,40,80,8],["Beef & broccoli + 1 cup steamed rice",640,35,80,18],["Shrimp with mixed vegetables + 1 cup rice",500,30,78,7],["Kung pao chicken (half order) + 1/2 cup rice",600,32,50,30],
    ["General Tso's chicken + rice",1300,50,160,50],["Moo shu chicken (2 pancakes) + 1/2 cup rice",560,36,55,20],["Chicken lo mein (half order)",650,32,80,22],
    ["Mapo tofu + 1 cup rice",620,24,80,22],["Steamed fish with ginger & scallion + rice",520,42,70,8],["Wonton soup + steamed chicken",420,38,40,12],
    ["Egg drop soup + chicken with broccoli",380,34,30,14],["Hot & sour soup + steamed veggie dumplings (6)",400,18,55,12],["Beef chow fun",900,35,100,38]],
  japanese:[
    ["Chicken teriyaki with rice & salad",650,42,85,14],["Salmon teriyaki with rice",700,40,75,25],["Sashimi (10 pc) + miso soup + seaweed salad",430,50,20,15],["Beef udon soup",600,30,90,12],
    ["Chicken ramen",650,38,80,18],["Bento box (chicken teriyaki, rice, salad)",780,45,100,20],["Sushi combo (8 pc nigiri) + miso",520,36,80,6],
    ["Shrimp tempura + rice (half order)",700,24,85,28],["Chicken katsu curry with rice",950,42,120,30],["Yakitori chicken skewers (5) + rice",520,40,55,14],["Soba noodle soup with tofu",420,20,70,6]],
  sushi:[
    ["Sashimi (10 pc) + miso soup",360,48,6,14],["2 tuna or salmon rolls + miso soup",600,32,90,10],["Chirashi bowl",650,45,85,12],["Poke bowl with rice",620,40,75,16],
    ["Salmon nigiri (6 pc) + seaweed salad",450,32,55,12],["Rainbow roll + miso soup",520,28,75,12],["Brown-rice veggie roll (2) + edamame",520,18,85,10],
    ["Spicy tuna roll (2) + miso",620,34,80,18],["Poke bowl, brown rice, salmon",650,38,65,24],["Sashimi platter (15 pc)",520,72,6,20],["California roll (2) + miso",560,16,90,14]],
  thai:[
    ["Chicken pad thai",900,40,110,32],["Chicken satay (4 skewers) + 1 cup jasmine rice",620,40,65,20],["Larb gai (chicken salad) + sticky rice",520,38,50,18],["Tom yum soup with shrimp + 1/2 cup rice",350,22,45,8],
    ["Green curry with chicken + 1 cup rice",850,35,85,40],["Basil chicken (pad kra pao) + 1 cup rice",720,38,80,26],["Pad see ew with chicken",850,36,100,32],
    ["Steamed fish with lime & chili + rice",520,44,60,12],["Tom kha gai (chicken coconut soup)",450,28,25,26],["Chicken pad thai (half order) + side salad",520,25,60,18],["Tofu stir-fry with vegetables + rice",600,22,80,20]],
  indian:[
    ["Tandoori chicken (half) + dal + 1/2 cup rice",650,55,55,22],["Chicken tikka (no cream sauce) + side salad",450,50,12,22],["Chana masala + 1 cup basmati rice",650,20,100,18],["Chicken tikka masala + rice",950,45,90,45],
    ["Lamb vindaloo + rice",900,42,80,45],["Dal + roti (2) + raita",620,24,90,16],["Chicken saag (spinach) + 1 cup rice",700,48,70,24],
    ["Palak paneer + 1/2 cup rice",750,26,55,48],["Tandoori fish + dal + salad",560,52,25,28],["Vegetable biryani",700,14,110,22],["Chicken biryani",850,42,95,32],["Chicken korma + naan",1100,42,85,65]],
  mediterranean:[
    ["Chicken shawarma plate (rice, salad, sauce on side)",700,48,65,26],["Chicken kebab plate with salad & hummus",620,50,35,30],["Falafel wrap",650,20,80,28],["Greek salad with grilled chicken",500,40,15,32],
    ["Beef/lamb kebab plate with rice & salad",800,45,65,38],["Chicken shawarma wrap",650,40,55,28],["Grilled fish plate with rice & salad",560,42,55,18],
    ["Falafel plate with hummus & salad",780,22,85,40],["Lentil soup + chicken kebab",520,40,40,20],["Veggie plate (hummus, tabbouleh, pita)",620,18,80,26],["Kofta kebab plate",780,42,55,42]],
  greek:[
    ["Chicken souvlaki plate with salad & rice",650,48,60,22],["Gyro plate (meat, pita, tzatziki, salad)",800,40,60,45],["Greek salad with grilled chicken",500,40,15,32],["Grilled fish with lemon potatoes & greens",600,42,40,30],
    ["Pork souvlaki plate",700,42,55,34],["Chicken gyro wrap",700,42,60,32],["Greek lemon chicken with potatoes",720,50,45,36],
    ["Grilled shrimp with rice & salad",500,38,55,12],["Vegetarian moussaka (small)",520,16,45,30],["Spanakopita + Greek salad",560,16,45,34],["Lamb chops with potatoes",850,52,35,55]],
  middle_eastern:[
    ["Chicken shawarma plate (rice, salad, sauce on side)",700,48,65,26],["Chicken kebab plate with salad & hummus",620,50,35,30],["Falafel plate with hummus",780,22,85,40],["Chicken shawarma wrap",650,40,55,28],
    ["Lamb shawarma plate",820,40,60,45],["Mixed grill platter (chicken & kofta)",900,55,55,50],["Chicken kebab wrap",620,42,50,26],
    ["Lentil soup + grilled chicken",480,42,35,16],["Grilled fish with rice",560,42,55,18],["Hummus & pita + side salad",520,16,70,20],["Shish tawook (chicken skewers) with rice",680,50,60,24]],
  sandwich:[
    ["Turkey sandwich on wheat, veggies, mustard",450,30,50,12],["Grilled chicken wrap",520,38,45,20],["Tuna salad sandwich",600,28,45,34],["Half turkey sandwich + cup of soup",420,25,48,13],
    ["Roast beef sandwich on rye",550,38,50,20],["Chicken salad sandwich",560,30,45,28],["Veggie sandwich with hummus",420,14,60,14],
    ["Club sandwich (turkey, bacon) on wheat",700,40,55,34],["Pastrami on rye",760,38,50,44],["Grilled cheese + tomato soup",720,24,70,38],["Chicken Caesar wrap",600,38,48,28],["Turkey & avocado wrap",520,32,45,24]],
  salad:[
    ["Grilled chicken salad, vinaigrette on side",450,40,20,24],["Salmon salad with vinaigrette",550,38,18,36],["Grain bowl with chicken",620,40,60,22],["Chicken Caesar salad",600,42,22,38],
    ["Steak salad with vinaigrette",560,42,18,34],["Shrimp salad",400,34,18,20],["Mediterranean bowl with falafel & hummus",620,20,65,30],
    ["Cobb salad (light dressing)",650,45,18,44],["Tuna salad (no bread)",420,38,12,24],["Veggie Buddha bowl",520,18,65,20],["Turkey & avocado salad",480,36,20,28]],
  seafood:[
    ["Grilled salmon, rice & vegetables",650,45,50,28],["Grilled shrimp skewers + rice & veggies",500,38,55,12],["Broiled cod with baked potato & veggies",520,42,55,12],["Fried fish basket with fries",1100,40,100,60],
    ["Blackened fish tacos (3)",560,38,50,22],["Seafood pasta (shrimp & scallops, half portion)",650,40,70,20],["Grilled tuna steak with vegetables",520,50,15,28],
    ["Lobster tail with rice & vegetables",520,48,50,14],["Shrimp cocktail + side salad",250,36,12,4],["Clam chowder (bowl) + grilled fish",620,42,45,30],["Baked haddock with rice & broccoli",480,42,50,10]],
  steak_house:[
    ["6 oz sirloin, steamed broccoli & baked potato",600,50,60,16],["8 oz filet with vegetables",550,58,10,30],["Grilled chicken with vegetables",450,55,12,18],["12 oz ribeye with mashed potatoes",1200,70,35,85],
    ["6 oz filet, side salad (no dressing)",420,46,8,22],["8 oz sirloin, steamed vegetables",480,54,10,24],["Grilled salmon with asparagus",560,46,12,36],
    ["Prime rib (8 oz) with baked potato",950,60,50,55],["Grilled shrimp with vegetables",380,38,12,18],["10 oz sirloin + salad",520,62,10,24],["Steak & shrimp combo (6 oz + shrimp)",620,60,15,34]],
  chicken:[
    ["Grilled chicken breast + 2 veggie sides",450,50,20,18],["3 grilled tenders + side salad",400,40,15,18],["Fried chicken sandwich",700,30,55,38],["Rotisserie quarter chicken (white) + beans",550,50,30,24],
    ["Rotisserie half chicken (white), no skin + 2 veggie sides",560,65,15,26],["6 grilled wings (dry rub) + celery",430,52,2,24],["Chicken Caesar salad",600,42,22,38],
    ["Grilled chicken wrap",520,38,45,20],["Fried chicken (3 pc) with mac & cheese",1100,55,75,62],["Chicken & rice bowl",620,44,70,16],["Chicken noodle soup + side salad",350,28,30,12]],
  korean:[
    ["Bibimbap with beef (light sauce)",650,35,85,18],["Bulgogi + 1 cup rice + kimchi",700,40,80,22],["Grilled chicken with rice & banchan",620,45,70,16],["Kimchi jjigae + 1/2 cup rice",500,30,45,22],
    ["Korean BBQ chicken (light sauce) + rice + lettuce",650,46,70,18],["Japchae (glass noodles) with beef",600,22,80,20],["Spicy pork (jeyuk) + rice",820,40,85,34],
    ["Tofu stew (sundubu) + 1/2 cup rice",480,26,40,24],["Galbi (short rib) + rice",900,45,70,48],["Grilled mackerel + rice + banchan",620,42,60,24],["Vegetable bibimbap + fried egg",580,20,85,16]],
  vietnamese:[
    ["Chicken pho",550,35,75,10],["Beef pho",600,35,75,15],["Grilled chicken vermicelli bowl",650,38,85,16],["2 fresh summer rolls with shrimp",280,16,40,6],
    ["Grilled pork vermicelli bowl",720,34,85,26],["Banh mi (grilled chicken)",560,32,60,20],["Lemongrass chicken with rice",650,42,70,20],
    ["Banh mi (pork)",650,28,60,32],["Rice plate with grilled shrimp",580,36,70,14],["Vegetarian pho with tofu",480,18,70,12],["Grilled chicken spring roll plate + rice",620,40,70,18]],
  breakfast:[
    ["Veggie omelet + fruit",450,28,20,28],["2 eggs, turkey sausage, wheat toast",520,35,35,26],["Egg-white omelet + wheat toast",350,30,30,12],["Pancake stack with eggs",800,25,110,28],
    ["Spinach & feta omelet + side salad",500,32,15,34],["Egg white scramble with veggies + fruit",320,26,25,12],["Turkey bacon, eggs & wheat toast",480,34,30,24],
    ["Breakfast burrito (egg & chicken)",650,38,55,30],["Greek yogurt parfait with granola",380,20,50,10],["French toast with berries",650,16,90,24],["Steak & eggs with toast",800,60,30,50]],
  coffee_shop:[
    ["Egg & cheese breakfast sandwich",400,20,35,20],["Protein box (eggs, cheese, fruit, bread)",450,23,40,23],["Turkey & cheese sandwich",500,28,48,20],
    ["Egg white & spinach wrap",320,22,34,10],["Turkey avocado wrap",520,32,45,24],["Greek yogurt with berries & granola",380,20,50,10],
    ["Chicken Caesar salad",600,42,22,38],["Veggie & hummus sandwich on whole grain",420,14,60,14],["Oatmeal with nuts & berries",420,12,65,12],["Chicken salad sandwich",560,30,45,28]],
  bbq:[
    ["Smoked turkey breast (6 oz), green beans & slaw",500,48,25,22],["Pulled chicken plate with 2 veggie sides",550,45,35,24],["Brisket (lean, 6 oz) + green beans",600,45,15,40],["Pulled pork sandwich + slaw",800,40,75,36],
    ["Smoked chicken (half, no skin) + 2 veggie sides",620,62,20,32],["Chopped brisket sandwich + slaw",850,48,70,42],["Smoked turkey sandwich + green beans",520,44,50,16],
    ["Ribs (half rack) + slaw",900,45,30,66],["Chicken salad plate",480,38,20,28],["Grilled chicken plate with baked beans & slaw",650,50,60,24],["Burnt ends (6 oz) + green beans",780,42,20,58]],
  default:[
    ["Grilled chicken with vegetables & rice",600,45,60,18],["Grilled fish with vegetables",500,40,25,24],["Large salad with grilled chicken",500,40,20,28],["Burger or sandwich with side salad",750,35,55,40],
    ["Grilled chicken sandwich on wheat + side salad",520,38,45,18],["Turkey club on wheat",600,38,50,26],["6 oz sirloin with vegetables",480,48,15,24],
    ["Chicken soup + half sandwich",450,32,45,14],["Salmon with rice & vegetables",650,44,55,26],["Veggie wrap + fruit",420,14,60,14],["Chicken Caesar wrap",600,38,48,28],["Shrimp with rice & vegetables",480,36,55,12]]
};
var M = { CHAINS: CHAINS, CUISINE_MEALS: CUISINE_MEALS };
if (typeof module !== "undefined" && module.exports) module.exports = M; else root.MENUS = M;
})(typeof self !== "undefined" ? self : this);
