export const CATEGORIES: Record<string,{description:string;subcategories:string[]}> = {
"Fiction":{description:"Invented worlds, lives and loves, from quiet dramas to far-off galaxies.",subcategories:["Romance","Mystery","Thriller","Fantasy","Horror","Adventure","Science Fiction","Drama","Historical Fiction"]},
"Biographies":{description:"The lives of remarkable people, told from the outside.",subcategories:["Leaders","Artists","Scientists","Explorers"]},
"Autobiographies & Memoirs":{description:"Lives told in the first person.",subcategories:["Life Stories","Memoirs","Coming of Age"]},
"History":{description:"Events, eras and people that shaped the world.",subcategories:["Ancient","Medieval","Modern","War & Conflict"]},
"Documentary":{description:"Real subjects, closely observed.",subcategories:["Society","Nature","Science","Culture"]},
"True Stories":{description:"Things that really happened, and are hard to believe.",subcategories:["Survival","Mystery Cases","Human Interest"]},
"Inspirational Stories":{description:"Stories of courage, change and second chances.",subcategories:["Resilience","Success","Kindness"]},
"Educational Stories":{description:"Learn something while you are swept along.",subcategories:["Science","Language","Life Skills"]},
"Religious & Spiritual Stories":{description:"Faith, doubt and the search for meaning.",subcategories:["Faith","Parables","Spiritual Journeys"]},
"Crime & Investigations":{description:"Cases, culprits and the people who chase them.",subcategories:["Detectives","Cold Cases","Courtroom"]}};
export const categoryNames=Object.keys(CATEGORIES);
export const slugify=(s:string)=>s.toLowerCase().replace(/&/g,"and").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
export const findCategoryBySlug=(slug:string)=>categoryNames.find(n=>slugify(n)===slug);
