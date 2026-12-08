/* Restaurant meal data.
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
{ id:"chickfila", name:"Chick-fil-A", a:["chick fil a","chickfila","chick-fil-a"], items:[
  ["Grilled Chicken Sandwich",390,28,44,12],
  ["12-ct Grilled Nuggets",200,38,2,5],
  ["8-ct Grilled Nuggets",130,25,1,3],
  ["Chick-fil-A Chicken Sandwich",420,29,41,18],
  ["8-ct Chick-fil-A Nuggets",250,27,11,11],
  ["Spicy Southwest Salad with Grilled Filet (no dressing)",400,33,26,18],
  ["Fruit Cup (medium)",70,1,17,0,"s"],
  ["Kale Crunch Side",170,3,10,13,"s"],
  ["Waffle Potato Fries (medium)",420,5,45,24,"s"] ]},
{ id:"mcdonalds", name:"McDonald's", a:["mcdonalds","mc donalds"], items:[
  ["Big Mac",590,25,46,34],["Quarter Pounder with Cheese",520,30,42,26],["McDouble",400,22,33,20],
  ["10-pc Chicken McNuggets",410,23,25,24],["Filet-O-Fish",390,16,38,19],["Hamburger",250,12,31,9],
  ["Double Quarter Pounder with Cheese",740,48,43,42],
  ["Small Fries",230,3,30,11,"s"],["Apple Slices",15,0,4,0,"s"] ]},
{ id:"wendys", name:"Wendy's", a:["wendys"], items:[
  ["Dave's Single",590,30,39,34],["Jr. Cheeseburger",290,15,26,13],["Classic Chicken Sandwich",490,29,49,20],
  ["Grilled Chicken Wrap",420,27,37,18],["Large Chili",370,25,34,15],["Small Chili",250,17,23,10,"s"],
  ["Plain Baked Potato",270,7,61,0,"s"],["Apple Bites",35,0,8,0,"s"] ]},
{ id:"tacobell", name:"Taco Bell", pairs:true, a:["taco bell"], items:[
  ["Chicken Power Menu Bowl",470,26,50,19],["3 Chicken Soft Tacos",480,36,45,15],["2 Chicken Soft Tacos",320,24,30,10],
  ["Chicken Quesadilla",520,27,38,27],["Bean Burrito",350,13,55,9],["Burrito Supreme (Beef)",390,16,51,14],
  ["Crunchy Taco",170,8,13,10,"s"],["Black Beans & Rice",170,4,30,4,"s"] ]},
{ id:"subway", name:"Subway", a:["subway"], items:[
  ["6\" Oven Roasted Turkey on Multigrain (veggies, no mayo)",280,20,42,4],["Footlong Oven Roasted Turkey (veggies, no mayo)",560,40,84,8],
  ["6\" Rotisserie-Style Chicken (veggies, no mayo)",320,27,40,6],["Footlong Rotisserie-Style Chicken (veggies, no mayo)",640,54,80,12],
  ["6\" Steak & Cheese",360,26,40,11],["6\" Tuna",450,19,38,25],["Rotisserie-Style Chicken Protein Bowl",270,34,12,9],
  ["6\" Veggie Delite",210,9,39,2],["Apple Slices",35,0,9,0,"s"] ]},
{ id:"panera", name:"Panera Bread", a:["panera","panera bread"], items:[
  ["Mediterranean Bowl with Chicken",640,38,57,28],["Green Goddess Cobb Salad with Chicken",530,41,27,30],
  ["Fuji Apple Salad with Chicken",570,35,35,32],["Teriyaki Chicken & Broccoli Bowl",690,36,94,19],
  ["Half Turkey & Cheddar Sandwich",430,25,39,18],["Cup of Chicken Noodle Soup",120,8,14,3,"s"],["Apple",80,0,21,0,"s"] ]},
{ id:"sweetgreen", name:"Sweetgreen", a:["sweetgreen"], items:[
  ["Harvest Bowl",715,35,64,37],["Kale Caesar (with chicken)",450,38,20,26],["Chicken Pesto Parm",530,38,37,27],
  ["Guacamole Greens",545,31,33,34],["Chicken + Brussels Plate (with wild rice)",600,45,45,27] ]},
{ id:"cava", name:"Cava", a:["cava","cava grill"], items:[
  ["Greens + Grains Bowl with Grilled Chicken, Hummus & Veggies",630,45,45,30],
  ["Salad Bowl with Grilled Chicken, Hummus, Feta & Veggies",480,40,20,27],
  ["Rice Bowl with Grilled Steak, Tzatziki & Veggies",700,40,60,32],
  ["Greek Chicken Pita",640,42,58,26] ]},
{ id:"panda", name:"Panda Express", plates:true, a:["panda express"], items:[
  ["Grilled Teriyaki Chicken",300,36,8,13],["Orange Chicken",490,25,51,23],["Broccoli Beef",150,9,13,7],
  ["String Bean Chicken Breast",190,14,13,9],["Kung Pao Chicken",290,16,14,19],["Black Pepper Angus Steak",180,19,10,7],
  ["Mushroom Chicken",220,13,10,14],["Honey Walnut Shrimp",360,13,35,23],
  ["Super Greens",90,6,10,3,"s"],["Steamed White Rice",380,7,87,0,"s"],["Chow Mein",510,13,80,20,"s"],["Fried Rice",520,11,85,16,"s"] ]},
{ id:"olivegarden", name:"Olive Garden", a:["olive garden"], items:[
  ["Herb-Grilled Salmon (with broccoli)",460,45,8,27],["Chicken Margherita",540,68,18,22],["Shrimp Scampi",510,30,48,21],
  ["Lasagna Classico",940,54,56,53],["Chicken Parmigiana",1060,77,88,44],["Minestrone Soup",110,5,17,1,"s"],["House Salad (light dressing)",120,3,12,6,"s"] ]},
{ id:"applebees", name:"Applebee's", a:["applebees","applebees grill bar","applebees neighborhood grill"], items:[
  ["6 oz Top Sirloin with Broccoli",380,46,10,17],["Blackened Cajun Salmon",590,45,30,32],["Grilled Chicken Breast Plate with Broccoli",420,50,14,16],
  ["Classic Burger",920,44,55,58],["Garlic Mashed Potatoes",330,5,30,21,"s"] ]},
{ id:"chilis", name:"Chili's", a:["chilis","chilis grill bar"], items:[
  ["6 oz Classic Sirloin with Steamed Broccoli",310,40,9,13],["Grilled Chicken Fajitas (no tortillas)",560,57,30,24],
  ["Ancho Salmon",600,48,30,32],["Margarita Grilled Chicken",650,56,70,17],["Black Beans",120,7,20,1,"s"],["Corn on the Cob",230,5,26,13,"s"] ]},
{ id:"starbucks", name:"Starbucks", a:["starbucks","starbucks coffee"], items:[
  ["Eggs & Cheddar Protein Box",460,23,40,24],["Chicken & Quinoa Protein Bowl",420,27,42,17],["Turkey, Provolone & Pesto on Ciabatta",520,30,50,22],
  ["Egg White & Roasted Red Pepper Egg Bites",170,12,11,8,"s"],["Spinach, Feta & Egg White Wrap",290,20,34,8] ]},
{ id:"fiveguys", name:"Five Guys", a:["five guys","five guys burgers and fries"], items:[
  ["Little Hamburger (lettuce, tomato, grilled onions)",540,23,40,26],["Hamburger (2 patties)",840,39,39,52],
  ["Little Hamburger, Lettuce Wrap",380,23,4,26],["Grilled Cheese",470,11,41,26],["Little Fries",530,8,72,23,"s"] ]},
{ id:"jerseymikes", name:"Jersey Mike's", a:["jersey mikes","jersey mikes subs"], items:[
  ["Regular #7 Turkey & Provolone (Mike's Way)",620,36,60,26],["Regular #13 Original Italian",770,35,61,41],
  ["Turkey & Provolone Sub in a Tub",380,31,10,24],["Regular Chicken Philly Cheese Steak",660,47,54,27] ]},
{ id:"qdoba", name:"Qdoba", a:["qdoba","qdoba mexican eats","qdoba mexican grill"], items:[
  ["Grilled Adobo Chicken Bowl (cilantro-lime rice, black beans, fajita veggies, pico)",610,43,70,15],
  ["Grilled Adobo Chicken Salad Bowl (no rice, black beans, pico)",380,40,30,11],
  ["Grilled Steak Bowl (brown rice, black beans, pico, cheese)",700,42,72,26] ]},
{ id:"bww", name:"Buffalo Wild Wings", a:["buffalo wild wings","bdubs","b dubs"], items:[
  ["6 Traditional Wings (dry rub)",430,52,0,24],["10 Traditional Wings (dry rub)",720,86,0,40],["6 Boneless Wings (no sauce)",420,24,32,22],
  ["Grilled Chicken Sandwich (no sauce)",600,45,48,24],["Side Salad (no dressing)",90,4,8,5,"s"],["Celery & Carrots (no dip)",30,1,7,0,"s"] ]},
{ id:"outback", name:"Outback Steakhouse", a:["outback","outback steakhouse"], items:[
  ["6 oz Victoria's Filet",320,46,0,14],["6 oz Center-Cut Sirloin",270,39,0,12],["Grilled Chicken on the Barbie",420,60,10,13],
  ["Grilled Salmon (7 oz)",500,46,2,34],["Steamed Broccoli",60,4,8,2,"s"],["Plain Baked Potato",300,8,63,1,"s"],["Fresh Seasonal Veggies",100,3,10,6,"s"] ]},
{ id:"texasroadhouse", name:"Texas Roadhouse", a:["texas roadhouse"], items:[
  ["6 oz Sirloin",250,38,0,10],["8 oz Sirloin",330,51,0,13],["Grilled BBQ Chicken",370,60,13,8],["Grilled Salmon (8 oz)",530,52,2,35],
  ["Green Beans",100,3,10,6,"s"],["Steamed Vegetables",80,3,10,4,"s"],["Plain Baked Potato",290,8,64,0,"s"],["Sweet Potato (plain)",350,5,82,0,"s"] ]},
{ id:"noodles", name:"Noodles & Company", a:["noodles company","noodles and company","noodles co"], items:[
  ["Pesto Cavatappi with Grilled Chicken (regular)",770,46,82,30],["Japanese Pan Noodles with Chicken (regular)",760,41,118,15],
  ["Zucchini Pesto with Grilled Chicken",420,34,23,23],["Spicy Korean Beef Noodles (regular)",770,38,110,20] ]},
{ id:"popeyes", name:"Popeyes", a:["popeyes","popeyes louisiana kitchen"], items:[
  ["3-pc Blackened Chicken Tenders",170,26,2,2],["5-pc Blackened Chicken Tenders",280,44,3,4],["Classic Chicken Sandwich",700,28,50,42],
  ["3-pc Classic Tenders",450,35,26,23],["Green Beans (regular)",60,2,7,3,"s"],["Red Beans & Rice (regular)",250,8,30,11,"s"],["Mashed Potatoes & Gravy (regular)",110,2,18,4,"s"] ]},
{ id:"kfc", name:"KFC", a:["kfc","kentucky fried chicken"], items:[
  ["Kentucky Grilled Chicken Breast",210,38,0,7],["2 Kentucky Grilled Chicken Breasts",420,76,0,14],["Original Recipe Chicken Breast",390,39,11,21],
  ["3 Extra Crispy Tenders",420,31,20,24],["Green Beans",25,1,4,0,"s"],["Corn on the Cob",70,2,16,1,"s"],["Mashed Potatoes & Gravy",130,2,19,5,"s"] ]},
{ id:"dominos", name:"Domino's", a:["dominos","dominos pizza"], items:[
  ["2 Slices Medium Thin Crust Chicken & Veggie",420,22,36,20],["2 Slices Medium Hand Tossed Cheese",420,17,52,16],
  ["3 Slices Medium Thin Crust Cheese",470,20,42,24],["8-pc Plain Boneless Chicken",360,28,26,16],["Garden Salad (no dressing)",70,4,6,4,"s"] ]},
{ id:"pizzahut", name:"Pizza Hut", a:["pizza hut"], items:[
  ["2 Slices Medium Thin 'N Crispy Cheese",400,16,42,18],["2 Slices Medium Hand-Tossed Pepperoni",460,20,50,20],
  ["8 Bone-In Naked Wings",640,68,0,40] ]},
{ id:"burgerking", name:"Burger King", a:["burger king"], items:[
  ["Whopper Jr.",330,16,28,18],["Whopper",670,31,51,40],["Hamburger",250,13,30,9],["8-pc Chicken Nuggets",380,18,25,23],
  ["Chicken Fries (9 pc)",290,16,21,16],["Small Fries",320,4,43,14,"s"] ]},
{ id:"jimmyjohns", name:"Jimmy John's", a:["jimmy johns"], items:[
  ["#4 Turkey Tom (8\")",510,26,49,22],["#4 Turkey Tom Unwich (lettuce wrap)",250,21,7,15],["#6 Veggie (8\")",640,22,52,38],["#2 Big John Unwich",230,22,4,14] ]},
{ id:"firehouse", name:"Firehouse Subs", a:["firehouse subs"], items:[
  ["Medium Turkey Breast Sub (no mayo)",510,35,62,13],["Medium Smokehouse Beef & Cheddar",760,42,64,38],["Hook & Ladder Salad",350,31,13,20] ]},
{ id:"shakeshack", name:"Shake Shack", a:["shake shack"], items:[
  ["Hamburger (single)",370,24,25,20],["ShackBurger (single)",500,29,26,30],["Chicken Bites (6 pc)",300,17,17,18],["Lettuce-Wrapped ShackBurger",360,26,6,27] ]},
{ id:"wingstop", name:"Wingstop", a:["wingstop"], items:[
  ["6 Classic Wings (Plain)",510,48,0,36],["8 Classic Wings (Lemon Pepper)",780,64,2,58],["Veggie Sticks",30,1,7,0,"s"] ]},
{ id:"canes", name:"Raising Cane's", a:["raising canes","raising canes chicken fingers"], items:[
  ["The Box Combo (4 fingers, fries, slaw, toast, sauce)",1520,49,140,82],["3 Chicken Fingers (no sauce)",390,37,19,18],["4 Chicken Fingers (no sauce)",520,49,25,24] ]},
{ id:"arbys", name:"Arby's", a:["arbys"], items:[
  ["Classic Roast Beef",360,23,37,14],["Roast Turkey & Swiss Wrap",590,35,50,28],["Double Roast Beef",510,38,38,24] ]},
{ id:"elpolloloco", name:"El Pollo Loco", a:["el pollo loco"], items:[
  ["Double Chicken Bowl",470,53,40,10],["2-pc Fire-Grilled Chicken (breast & wing)",320,49,0,13],["Original Pollo Bowl",540,35,79,9],
  ["Pinto Beans (small)",110,7,18,1,"s"],["Fresh Vegetables (small)",50,2,6,3,"s"] ]},
{ id:"culvers", name:"Culver's", a:["culvers"], items:[
  ["Grilled Chicken Sandwich",390,37,38,10],["ButterBurger Single",390,20,38,17],["Cod Filet Sandwich",620,23,62,31],["Steamed Broccoli",35,3,7,0,"s"] ]},
{ id:"jackinthebox", name:"Jack in the Box", a:["jack in the box"], items:[
  ["Grilled Chicken Sandwich",430,31,41,17],["Hamburger",340,16,34,16],["Chicken Teriyaki Bowl",690,26,130,6] ]},
{ id:"dunkin", name:"Dunkin'", a:["dunkin","dunkin donuts"], items:[
  ["Turkey Sausage, Egg & Cheese on English Muffin",450,24,36,23],["Egg & Cheese Wake-Up Wrap",180,7,14,10],["Veggie Egg White Omelet Bites",170,13,10,8] ]},
{ id:"sonic", name:"Sonic Drive-In", a:["sonic","sonic drive in"], items:[
  ["Grilled Chicken Sandwich",440,32,46,14],["Jr. Burger",330,14,30,17],["Grilled Chicken Wrap",530,30,38,28] ]}
];

var CUISINE_MEALS = {
  american:[["Grilled chicken breast, steamed veggies & baked potato",620,50,60,18],["6 oz sirloin, side salad & veggies",520,45,18,28],["Turkey club on wheat (no mayo) + side salad",650,40,55,28],["Cobb salad with grilled chicken, light dressing",650,45,18,44]],
  burger:[["Single cheeseburger, lettuce-wrapped",450,30,8,33],["Single burger with lettuce & tomato",520,28,40,26],["Grilled chicken sandwich",450,35,42,15],["Single burger + side salad",600,30,45,32]],
  pizza:[["2 slices thin-crust cheese pizza + side salad",520,22,52,24],["2 slices regular veggie pizza",480,20,60,18],["2 slices thin-crust chicken & veggie",450,26,40,20],["3 slices regular cheese pizza",850,36,100,32]],
  italian:[["Grilled chicken with roasted vegetables",500,50,20,24],["Spaghetti marinara with grilled chicken (half portion)",620,42,75,15],["Grilled salmon with vegetables",560,42,15,36],["Chicken piccata with side veggies",620,48,22,36]],
  mexican:[["Chicken burrito bowl (rice, beans, salsa, lettuce)",620,45,70,15],["3 grilled chicken tacos on corn tortillas",500,38,45,17],["Steak fajitas (half the tortillas)",720,50,55,32],["Chicken tortilla soup + side salad",420,30,35,17],["Chicken burrito (rice, beans, salsa, cheese)",950,55,110,30]],
  chinese:[["Steamed chicken & broccoli with brown sauce + 1 cup rice",560,40,80,8],["Beef & broccoli + 1 cup steamed rice",640,35,80,18],["Shrimp with mixed vegetables + 1 cup rice",500,30,78,7],["Kung pao chicken (half order) + 1/2 cup rice",600,32,50,30],["General Tso's chicken + rice",1300,50,160,50]],
  japanese:[["Chicken teriyaki with rice & salad",650,42,85,14],["Salmon teriyaki with rice",700,40,75,25],["Sashimi (10 pc) + miso soup + seaweed salad",430,50,20,15],["Beef udon soup",600,30,90,12]],
  sushi:[["Sashimi (10 pc) + miso soup",360,48,6,14],["2 tuna or salmon rolls + miso soup",600,32,90,10],["Chirashi bowl",650,45,85,12],["Poke bowl with rice",620,40,75,16]],
  thai:[["Chicken pad thai",900,40,110,32],["Chicken satay (4 skewers) + 1 cup jasmine rice",620,40,65,20],["Larb gai (chicken salad) + sticky rice",520,38,50,18],["Tom yum soup with shrimp + 1/2 cup rice",350,22,45,8],["Green curry with chicken + 1 cup rice",850,35,85,40]],
  indian:[["Tandoori chicken (half) + dal + 1/2 cup rice",650,55,55,22],["Chicken tikka (no cream sauce) + side salad",450,50,12,22],["Chana masala + 1 cup basmati rice",650,20,100,18],["Chicken tikka masala + rice",950,45,90,45]],
  mediterranean:[["Chicken shawarma plate (rice, salad, sauce on side)",700,48,65,26],["Chicken kebab plate with salad & hummus",620,50,35,30],["Falafel wrap",650,20,80,28],["Greek salad with grilled chicken",500,40,15,32]],
  greek:[["Chicken souvlaki plate with salad & rice",650,48,60,22],["Gyro plate (meat, pita, tzatziki, salad)",800,40,60,45],["Greek salad with grilled chicken",500,40,15,32],["Grilled fish with lemon potatoes & greens",600,42,40,30]],
  middle_eastern:[["Chicken shawarma plate (rice, salad, sauce on side)",700,48,65,26],["Chicken kebab plate with salad & hummus",620,50,35,30],["Falafel plate with hummus",780,22,85,40],["Chicken shawarma wrap",650,40,55,28]],
  sandwich:[["Turkey sandwich on wheat, veggies, mustard",450,30,50,12],["Grilled chicken wrap",520,38,45,20],["Tuna salad sandwich",600,28,45,34],["Half turkey sandwich + cup of soup",420,25,48,13]],
  salad:[["Grilled chicken salad, vinaigrette on side",450,40,20,24],["Salmon salad with vinaigrette",550,38,18,36],["Grain bowl with chicken",620,40,60,22],["Chicken Caesar salad",600,42,22,38]],
  seafood:[["Grilled salmon, rice & vegetables",650,45,50,28],["Grilled shrimp skewers + rice & veggies",500,38,55,12],["Broiled cod with baked potato & veggies",520,42,55,12],["Fried fish basket with fries",1100,40,100,60]],
  steak_house:[["6 oz sirloin, steamed broccoli & baked potato",600,50,60,16],["8 oz filet with vegetables",550,58,10,30],["Grilled chicken with vegetables",450,55,12,18],["12 oz ribeye with mashed potatoes",1200,70,35,85]],
  chicken:[["Grilled chicken breast + 2 veggie sides",450,50,20,18],["3 grilled tenders + side salad",400,40,15,18],["Fried chicken sandwich",700,30,55,38],["Rotisserie quarter chicken (white) + beans",550,50,30,24]],
  korean:[["Bibimbap with beef (light sauce)",650,35,85,18],["Bulgogi + 1 cup rice + kimchi",700,40,80,22],["Grilled chicken with rice & banchan",620,45,70,16],["Kimchi jjigae + 1/2 cup rice",500,30,45,22]],
  vietnamese:[["Chicken pho",550,35,75,10],["Beef pho",600,35,75,15],["Grilled chicken vermicelli bowl",650,38,85,16],["2 fresh summer rolls with shrimp",280,16,40,6]],
  breakfast:[["Veggie omelet + fruit",450,28,20,28],["2 eggs, turkey sausage, wheat toast",520,35,35,26],["Egg-white omelet + wheat toast",350,30,30,12],["Pancake stack with eggs",800,25,110,28]],
  coffee_shop:[["Egg & cheese breakfast sandwich",400,20,35,20],["Protein box (eggs, cheese, fruit, bread)",450,23,40,23],["Turkey & cheese sandwich",500,28,48,20]],
  bbq:[["Smoked turkey breast (6 oz), green beans & slaw",500,48,25,22],["Pulled chicken plate with 2 veggie sides",550,45,35,24],["Brisket (lean, 6 oz) + green beans",600,45,15,40],["Pulled pork sandwich + slaw",800,40,75,36]],
  default:[["Grilled chicken with vegetables & rice",600,45,60,18],["Grilled fish with vegetables",500,40,25,24],["Large salad with grilled chicken",500,40,20,28],["Burger or sandwich with side salad",750,35,55,40]]
};
var M = { CHAINS: CHAINS, CUISINE_MEALS: CUISINE_MEALS };
if (typeof module !== "undefined" && module.exports) module.exports = M; else root.MENUS = M;
})(typeof self !== "undefined" ? self : this);
