
// Inserer une row
db.publis.insertOne({
    "type": "Article",
    "title": "SmartKom-Public.",
    "pages": {"start": 471, "end": 492},
    "year": 2006,
    "booktitle": "SmartKom",
    "url": "db/series/cogtech/54023732.html#HorndaschRR06",
    "authors": ["Axel Horndasch","Horst Rapp","Hans Ruttger"]
});


// Selectionner tout
db.getCollection("publis").find({})

// d- Remplacer l’année de l’article « Massimo Zancarano » par 2014 ; 
db.publis.updateOne(
    {authors: "Massimo Zancanaro"},
    {$set: {year: 2014}}
);

// e- Afficher les articles publiés en 2006  
db.publis.find(
    {"year": 2006}
)

// f - Afficher uniquement le titre et les auteurs de ces articles
db.publis.find(
    {year: 2006},  // filter 
    {title: 1, authors: 1} // projection
)

// g- … uniquement le titre et les auteurs de ces articles sans l’identifiant du document 
db.publis.find(
    {year: 2006},  // filter 
    {title: 1, authors: 1, _id: 0} // projection
)

// h- Afficher les titres des articles dont l’année de publication est supérieure à 2006
db.publis.find(
    {year: { $gt: 2006 }},  // filter 
    {title: 1, authors: 1, _id: 0} // projection
)

// i- Supprimer le document publié en 2006 
db.publis.deleteOne(
    {year: 2006}
)

// j- Supprimer la collection publis (vérifier qu’elle est bien supprimée).
db.publis.drop();


// mongimport command
// mongoimport --host=localhost:27017 --db=DBLP --collection=publis  --jsonArray --type=json ./dblp.json;



// 3- Exploitation d’une BD existante
// 1. Liste de tous les livres (type « Book »), afficher leur nombre;
db.publis.find(
    {type: "Book"}
);

// 2. Liste des publications depuis 2011; 
db.publis.find(
    {year: { $gte: 2011 }}
);

// 3. Liste des livres depuis 2014 ; 
db.publis.find(
    {type: "Book", year: { $gte: 2014 }}
)


// 4. Liste des publications de l’auteur « Pei Wang »  (utiliser aussi ces deux autres options) « Wang » et « Pei wang »  ( expression  nom : /aaa/i ; cherche le nom qui comporte aaa + « i » insensible à la casse) 
db.publis.find(
    {authors: /wang/i}
)

// TODO:  5. Liste de tous les éditeurs (type « publisher »), distinct puis leur nombre 
db.publis.aggregate(
    [{ $group: {_id: "$type"} }]
)
db.people.distinct( "type" )



// 6. Les 10 premières publications de «Toru Ishida» 
db.publis.find(
    { authors: "Toru Ishida" }
).limit(10)


// 7. Liste (puis nombre) de publications de type « Phd » entre 2010 et 2020 
db.publis.find(
    {type: "Phd", year: { $gte: 2010, $lte: 2020 }}
).count();

// 8. Liste de publications de type « Phd »  ou l’année entre 2010 et 2020 
db.publis.find(
    {$or: [{type: "Phd"}, {year: {$gte: 2010, $lte: 2020}}] }
);

// 9. Liste de publications de « Toru Ishida » et «Yue Suo» 
// Version 1: 
db.publis.find(
    {$and: [{authors: "Toru Ishida"}, {authors: "Yue Suo"}]}
)
// Version 2: 
db.publis.find(
    {authors: {$all: ["Toru Ishida", "Yue Suo"]}}
)

// 10. Liste des publications dont le titre commence  - - - 
// par «Gu» ( titre :/^Gu /  « ^ » est le symbole commence par)   
// se termine par « retrieval » (/retreval$/i, (i insensible à la casse) ; 
// comporte le mot  « retrieval ». (détail ici 
// https://www.mongodb.com/docs/manual/reference/operator/query/regex/) 
db.publis.find(
    {title: /^Gu.*retrieval$/i}
);

// 11. Liste des publications avec 2 auteurs {$size :2} 
db.publis.find(
    {authors: {$size: 2}}
);

// 12. Liste des publications qui possèdent un « publisher »

// Solution NOAM
db.publis.find(
    {publisher: /.*/ }
);

// Solution 2: À privilégier
db.publis.find(
    {publisher: {$exists: true}}
);

// 13. Liste des publications qui ne possèdent pas de « pubisher » (contrairement au modèle relationnel quand un «publisher» est absent il n’apparaît pas dans le document en relationnel on met « NULL ») 
db.publis.find(
    {publisher: {$exists: false}}
);



// Opérations d’agrégation

// 14. Trier les publications de « Toru Ishida » par titre de livre (booktitle) et par page de début ; 
db.publis.aggregate([
    {$match: {authors: "Toru Ishida"}},
    {$sort: {booktitle: 1, "page.start": 1}}
]);

// 15. Projeter (lister uniquement) le résultat sur le titre de la publication, et les pages ; 
db.publis.aggregate([
    {$match: {authors: "Toru Ishida"}},
    {$sort: {booktitle: 1, "page.start": 1}},
    {$project: {title: 1, pages: 1}}
]);

// 16. Compter le nombre de ses (Toru Ishida) publications ;
db.publis.aggregate([
    {$match: {authors: "Toru Ishida"}},
    {$sort: {booktitle: 1, "page.start": 1}},
    {$project: {title: 1, pages: 1}},
    {$count: "Livres de Toru"}
]);

// 17. Compter le nombre de publications par type. 
db.publis.aggregate([
    {
        $group: {
            _id: "$type",
            Nombre: {$count: {}}
        }
    }
]);

// 18. Compter le nombre de publications depuis 2011 et par type (équiv. Group by type en SQL) 
db.publis.aggregate([
    {$match: {year: {$gte: 2011}}},
       {$group: {
            _id: "$type",
            Nombre: {$count: {}}
        }
    }
]);

// 19. db.publis.aggregate([{$unwind: "$authors"}]);  
// Déconstruit le tableau "authors" d’un document d’entrée afin de générer un document de sortie pour chaque auteur présent dans ce tableau.


// 20. Compter le nombre de publications par auteur et trier le résultat par ordre croissant ; 
db.publis.aggregate([
  { $unwind: "$authors" },
  { $group: { _id: "$authors", count: { $sum: 1 } } },
  { $sort: { count: 1 } }
]);


// 21. Le nombre d’auteurs par publication, trié suivant le nombre d’auteurs
db.publis.aggregate([
  { $project: { title: 1, nbAuthors: { $size: "$authors" } } },
  { $sort: { nbAuthors: 1 } }
])




// 4- Complément TP2 :  Lien Modèle relationnel – Modèle NoSQL Document.

// Q4.1. Insérer les données de la base de données 
db.users.insertMany([
  {
    idUser: 1,
    name: "MB",
    followers: [2],
    tweets: [
      { idTweet: 1, text: "Ceci est un premier tweet de MB", createdAt: ISODate("2022-06-10T10:45:00") },
      { idTweet: 2, text: "On fait du MongoDB en TP, ce n'est pas mal (https://www.mongodb.com/docs/manual/)", createdAt: ISODate("2022-06-12T14:00:00"), hashtags: ["MongoDB"] },
      { idTweet: 3, text: "On a une évaluation de la SAE, c'est ouf, @JM", createdAt: ISODate("2023-06-14T08:00:00") }
    ]
  },
  {
    idUser: 2,
    name: "GC",
    followers: [3,4],
    tweets: [
      { idTweet: 4, text: "Hello, temps magnifique aujourd'hui", createdAt: ISODate("2022-02-24T14:00:00") },
      { idTweet: 5, text: "@MB pas mal MongoDB, je l'ai fait l'année dernière", createdAt: ISODate("2023-06-12T15:00:00"), hashtags: ["MongoDB"] }
    ]
  },
  {
    idUser: 3,
    name: "KS",
    followers: [4],
    tweets: [
      { idTweet: 6, text: "Vivement les vacances", createdAt: ISODate("2024-06-30T17:00:00") }
    ]
  },
  {
    idUser: 4,
    name: "JM",
    followers: [1,2,3]
  }
])

//Q4.2. Ajoutez le tweet text: "Mon premier tweet" à l’utilisateur numéro 4.
db.users.updateOne(
  { idUser: 4 },
  { 
    $push: { 
      tweets: { 
        idTweet: 7,
        text: "Mon premier tweet",
        createdAt: new Date()
      }
    }
  }
)

//Q4.3. Donnez la requête permettant d’obtenir le deuxième tweet de l’utilisateur "MB". 
db.users.find(
  { name: "MB" },
  { tweets: { $slice: [1, 1] } }
)

// Q4.4. Donnez la requête permettant d’obtenir les tweets contenant une url (présence de la chaîne de caractères ’http ou https’) 
db.users.aggregate([
  { $unwind: "$tweets" },
  { $match: { "tweets.text": /https?/ } },
  { $project: { _id: 0, tweet: "$tweets" } }
])

//Q4.5. Donnez la requête permettant d’obtenir le plus grand nombre de followers.
db.users.aggregate([
  { $project: { name: 1, nbFollowers: { $size: "$followers" } } },
  { $sort: { nbFollowers: -1 } },
  { $limit: 1 }
])

//Q4.6. Donnez la requête permettant d’obtenir les utilisateurs qui sont suivis par les utilisateurs 2 ou 4. 
db.users.find(
  { followers: { $in: [2, 4] } },
  { name: 1 }
)

//Q4.7. Donnez la requête permettant d’obtenir les utilisateurs qui sont suivis à la fois par les utilisateurs 2 et 4.
db.users.find(
  { followers: { $all: [2, 4] } },
  { name: 1 }
)

// Q4.8. Donnez la requête permettant d’obtenir les utilisateurs dont le premier tweet date de Juin 2022. 
db.users.find({
  "tweets.0.createdAt": {
    $gte: ISODate("2022-06-01"),
    $lte: ISODate("2022-06-30")
  }
})

// Q4.9. Donnez la requête permettant d’obtenir les utilisateurs qui ont utilisé le hashtag « mongodb ». 
db.users.find(
  { "tweets.hashtags": "MongoDB" },
  { name: 1 }
)

// Q4.10. Donnez la requête permettant d’obtenir le nombre de tweets par utilisateur. 
db.users.aggregate([
  { $project: { name: 1, nbTweets: { $size: "$tweets" } } }
])

// Q4.11. Donnez la requête permettant d’obtenir le nombre de hashtags pour chaque tweet. 
db.users.aggregate([
  { $unwind: "$tweets" },
  { $project: {
      idTweet: "$tweets.idTweet",
      nbHashtags: { $size: "$tweets.hashtags" }
  }}
])