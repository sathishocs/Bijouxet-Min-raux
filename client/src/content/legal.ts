// Texts copied verbatim from the previous site (bijouxetmineraux.com). Generated once — edit freely.
export type Block = { t: 'h2'; text: string } | { t: 'p'; text: string } | { t: 'ul'; items: string[] } | { t: 'id'; lines: string[] }
export interface LegalPage { title: string | null; blocks: Block[] }
export const LEGAL: Record<'livraison' | 'paiement' | 'cgv' | 'confidentialite', LegalPage> = {
 "livraison": {
  "title": "Les conditions de Livraisons",
  "blocks": [
   {
    "t": "h2",
    "text": "Livraison de vos colis"
   },
   {
    "t": "p",
    "text": "Minéral Création vous propose différents modes de livraison selon les produits commandés et votre choix."
   },
   {
    "t": "h2",
    "text": "SO Colissimo La Poste"
   },
   {
    "t": "p",
    "text": "Livraison en 48h ouvrées, à compter de la prise en charge par La Poste, sous réserve des heures limites de dépôt. Délai moyen, généralement constaté (jours ouvrés du lundi au samedi) à compter de la date de prise en charge du colis. En vous munissant de votre numéro de colis, vous pouvez le suivre en vous connectant au site : www.laposte.fr/colissimo"
   },
   {
    "t": "h2",
    "text": "Faites-vous livrer à l'adresse de votre choix !"
   },
   {
    "t": "p",
    "text": "Votre colis vous est livré dans votre boîte aux lettres sans signature ou avec. Si sa taille ne permet pas une remise en boîte aux lettres, il sera mis à votre disposition dans le bureau de poste auquel vous êtes rattaché. Vous disposez de 10 jours ouvrables depuis l'arrivée de votre colis en bureau de poste pour venir le retirer. Passé ce délai, il sera retourné à l'expéditeur. Dans tous les cas vous êtes informé, par courriel de la livraison de votre colis."
   },
   {
    "t": "p",
    "text": "Disponible pour toute livraison en France métropolitaine et Monaco."
   },
   {
    "t": "h2",
    "text": "Faites-vous livrer chez un commerçant à proximité de votre adresse !"
   },
   {
    "t": "p",
    "text": "Vous pouvez choisir parmi l’un des nombreux commerçants, à proximité de votre domicile, de votre lieu de travail ou de vacances, auprès duquel vous souhaitez vous faire livrer. Vous serez informé de la disponibilité de votre colis par un courriel qui vous permettra de venir le retirer dans les 10 jours ouvrables. Passé ce délai, votre colis sera retourné à l’expéditeur."
   },
   {
    "t": "p",
    "text": "Disponible pour toute livraison en France métropolitaine."
   },
   {
    "t": "h2",
    "text": "Faites-vous livrer directement dans l'un des 10 000 bureaux de poste de votre choix !"
   },
   {
    "t": "p",
    "text": "Vous pouvez choisir le bureau de poste dans lequel vous souhaitez vous faire livrer (sans passage préalable de votre facteur à domicile). Vous serez informé de la disponibilité de votre colis par SMS et par courriel, avec un bon de retrait vous permettant de venir le retirer en bureau dans les 10 jours ouvrables. Passé ce délai, votre colis sera retourné à l’expéditeur."
   },
   {
    "t": "p",
    "text": "Disponible pour toute livraison en France métropolitaine."
   },
   {
    "t": "h2",
    "text": "Courriers et petits colis suivis"
   },
   {
    "t": "p",
    "text": "La Lettre suivie est une solution d’envoi pour toutes vos petites commandes d’une épaisseur de moins 3 cm , intégrant un service de suivi ( www.pro.csuivi.courrier.laposte.fr) même en cas d’absence, par la distribution directement en boîte aux lettres"
   },
   {
    "t": "p",
    "text": "La lettre ou petit colis suivi est le moins couteux sur un délai moyen de 48h00 à 72h00 maxi, mais pour des colis EN EMBALLAGE d’épaisseur maxi de 3 cm"
   },
   {
    "t": "h2",
    "text": "Courriers et petits colis bulles sans suivis"
   },
   {
    "t": "p",
    "text": "Pour vos petites commandes, un article de petite taille et très léger sans suivi et directement livré en boites aux lettres dans une enveloppe bulle."
   },
   {
    "t": "p",
    "text": "Le tarif le moins coûteux mais limité en poids et taille avec un délai parfois plus long et sans suivi."
   }
  ]
 },
 "paiement": {
  "title": "Les conditions de Paiements",
  "blocks": [
   {
    "t": "h2",
    "text": "Paiement en 1 fois par CB ou par compte Paypal"
   },
   {
    "t": "p",
    "text": "Vous payer en 1fois le montant total de votre commande soit par Paypal soit par CB."
   },
   {
    "t": "h2",
    "text": "Pourquoi utiliser PayPal ?"
   },
   {
    "t": "p",
    "text": "Effectuez des achats ou envoyez des paiements avec PayPal : c'est gratuit !"
   },
   {
    "t": "p",
    "text": "Achetez et payez en toute tranquillité en enregistrant vos informations auprès de PayPal."
   },
   {
    "t": "h2",
    "text": "Paiement en 4 fois sans frais par CB ou par Compte Paypal"
   },
   {
    "t": "p",
    "text": "Vous payer en toute securite en ligne avec paypal CB ou compte Paypal en 4 fois sans frais. 25% de votre commande sera prélevé dans un premier temps puis echelonné sur 3 autres paiements. Vous recevrez directement soit de paypal soit de votre banque l'échéancier"
   },
   {
    "t": "h2",
    "text": "Pourquoi utiliser PayPal ?"
   },
   {
    "t": "p",
    "text": "Effectuez des achats ou envoyez des paiements avec PayPal : c'est gratuit !"
   },
   {
    "t": "p",
    "text": "Achetez et payez en toute tranquillité en enregistrant vos informations auprès de PayPal."
   },
   {
    "t": "h2",
    "text": "Le Paiement par CARTE BLEUE - VISA - MASTERCARD (100% sécurisé)"
   },
   {
    "t": "p",
    "text": "Pour la sécurité de vos paiements nous utilisons le système « PAYBOX : E-transaction », la solution de paiement par carte bancaire mise au point par notre banque Crédit Agricole."
   },
   {
    "t": "p",
    "text": "Avec ce système, votre paiement par carte s'effectue directement sur le serveur sécurisé de notre banque pour notre compte."
   },
   {
    "t": "p",
    "text": "A aucun moment votre numéro de carte, ni les autres données confidentielles qui lui sont rattachées, ne nous seront communiquées."
   },
   {
    "t": "p",
    "text": "Les échanges sont cryptés et sécurisés grâce au protocole SSL 3 (Secure Socket Layer) sur l'Internet, protocole qui est devenu une norme mondiale et qui est utilisable par les principaux navigateurs."
   },
   {
    "t": "p",
    "text": "C'est le moyen de paiement le plus rapide pour vous permettre de recevoir votre commande dans les meilleurs délais."
   },
   {
    "t": "h2",
    "text": "Paiement par CHÈQUE avec un montant MAXI limité"
   },
   {
    "t": "p",
    "text": "Vous pouvez régler vos achats par chèque avec une limite MAXI de montant de commande de 70.00 euros T.T.C, pour nous garantir des sommes trop élevé lors des chèques sans provision encore trop fréquent."
   },
   {
    "t": "p",
    "text": "les chèques doivent être adressé à l’ordre de MINÉRAL CRÉATION."
   },
   {
    "t": "p",
    "text": "Vos règlements par chèque seront envoyés à l'adresse suivante: MINERAL CRÉATION 50 RUE GENERAL DE GAULLE 69530 BRIGNAIS - FRANCE"
   }
  ]
 },
 "cgv": {
  "title": "Conditions générales de vente",
  "blocks": [
   {
    "t": "id",
    "lines": [
     "Nom de l'entreprise",
     "Minéral Création SARL",
     "Siège social",
     "50 rue Général de Gaulle 69530 BRIGNAIS",
     "Coordonnées de contact",
     "Tel : 04 69 32 44 31",
     "Mail : contact@mineralcreation.fr",
     "N° de TVA",
     "FR5451311439700021",
     "Le site internet www.bijouxetmineraux.com est édité par :",
     "MINERAL CREATION",
     "SIREN : 513 114 397 RCS Lyon",
     "50 rue du Général de Gaulle",
     "69530 BRIGNAIS",
     "France",
     "Capital social : 7 500 euros",
     "N° de déclaration à la cnil : 1980841 v 0",
     "Le site www.bijouxetmineraux.com est hébergé par IONOS."
    ]
   },
   {
    "t": "p",
    "text": "Les Présentes conditions générales de vente sont applicables à compter du 01 janvier 2008, pour l'ensemble de nos produits et services présents sur notre Boutique ' www.bijouxetminéraux.com. est représenté par la société SARL MINERAL CREATION sous le numéro de siret:51311439700013."
   },
   {
    "t": "p",
    "text": "Toutes commandes de l'ensemble de nos articles présents sur notre boutique 'www.bijoux et minéraux.com ' entraînent et impliquent l'adhésion sans réserve, aux présentes conditions générales de vente et annuleraient toute clause ou conditions particulières, avenants, documents ou correspondances clients, sauf accord dérogatoire proposé par notre société Minéral Création."
   },
   {
    "t": "p",
    "text": "L'ensemble de nos articles et Tarifs est valable et disponible, tant qu'ils sont visibles sur notre boutique. Dans l'éventualité d'une indisponibilité, de nos produits après passation de votre commande, vous serez informé sans délai par mail, et votre commande sera annulée et vous serez aussitôt remboursé des lors que votre compte bancaire a été débité. Toutefois il est possible si vous le désirez, de trouver une solution de remplacement avec un autre article de prix équivalent avant de vous rembourser votre paiement."
   },
   {
    "t": "p",
    "text": "L'identification de nos produits par des photographies et caractéristiques techniques, sont destinées à donner l'exactitude de l'article concerné, toutefois certains articles n'étant pas en vente unique mais multiple, les données resteront plus générales et les photographies non contractuelles."
   },
   {
    "t": "p",
    "text": "Lors de la commande, nous ne pourrions être tenus pour responsable d'éventuelles erreurs de livraison et autres litiges, et des conséquences financières, car il appartient à l'acheteur de vérifier la conformité de l'ensemble de ses renseignements."
   },
   {
    "t": "p",
    "text": "Les prix figurants sur le site sont indiqués en euros. Les modes de paiements acceptés sur notre boutique, sont soit par carte bancaire, et carte bancaire via PayPal, ou PayPal seul, soit par chèque à l'ordre de Minéral Création pour un montant maximum de 110.00 T.T.C, soit par virement bancaire .Toutefois, la société Minéral Création se réserve le droit de ne pas enregistrer un paiement et ne pas enregistrer une commande pour quelque raison que ce soit, tenant en particulier à un problème de paiement incomplet sur une précédente commande ou celle en cour, ou de litiges de livraison. Par la validation du bon de commande, vous nous garantissez disposer des autorisations nécessaires pour utiliser le mode de paiement que vous aurez choisi. Tous nos modes de paiement via le net sont sécurisés ;"
   },
   {
    "t": "p",
    "text": "Nous expédions les produits après réception du règlement. L'article reste la propriété de Minéral Création tant que le paiement du produit n'a pas été effectué. Dès que le règlement a été reçu (plusieurs modes de règlements sont à la disposition du client) la propriété du produit est transférée. Pour les livraisons, les produits vous seront livrés à l'adresse indiquée sur le bon de commande sur la France métropolitaine, les DOM, Europe, Suisse et Belgique. Les envois s'effectueront via les services de la poste COLISSIMO, LETTRE SUIVIE, lettre prioritaire frais de poste en vigueur selon le poids du colis."
   },
   {
    "t": "p",
    "text": "Les délais de livraison après validation du bordereau par les services postaux, seront sous la responsabilité de la poste. Les frais de ports sont calculés suivant le poids des différents produits commandés. Les produits sont expédiés à l’adresse indiquée par l’expéditeur entre 48h et 72h via principalement par colissimo sauf autres demandes du client à partir du règlement de la commande pour la France. En cas d’absence du destinataire ou de la personne pouvant prendre possession du colis, un avis de passage sera déposé dans la boite aux lettres qui indiquera au client que son colis est en attente à la poste (Le colis reste 15 jours maximum au bureau de poste local avant réexpédition à notre adresse). Concernant les autres destinations qui ne rentrent pas dans nos critères géographiques : il faut nous envoyer par mail à contact@mineralcreation.fr l’adresse de livraison, le mode de transports afin que nous puissions déterminer les frais de ports; Nous informons par retour de mail. En cas de retard de livraison par la poste dans les deux jours ouvrés suivant la date d’expédition, nous vous suggérons de vous renseigner sur le site colissimo.fr qui vous indiquera ou se trouve votre colis. Si aucune information ne vous est transmise par la poste, contactez-nous soit par mail à contact@mineralcreation.fr soit par téléphone au 04 78 05 14 47064 69 32 44 31. Nous nous rapprocherons nous même de la poste afin qu’une enquête soit ouverte. Une enquête auprès de la poste peut durer 21 jours à partir de la date de réclamation. Dans le cas où le colis serait retrouvé, il sera ré acheminé chez le destinataire, dans le cas contraire le colis sera considéré comme perdu auprès de la poste."
   },
   {
    "t": "h2",
    "text": "Modalités particulières d’un retour pour rétractation"
   },
   {
    "t": "p",
    "text": "Nous vous accordons un délai de rétractation de 10 jours calendaires pour retourner, les produits ne vous convenant pas. Ces délais courent à compter du lendemain de la réception du produit. Ces délais expirés, vous ne disposez plus de ce droit de rétraction. Afin de vous assurer la bonne gestion des retours, nous vous invitons à signaler préalablement votre retour à notre service client : Par téléphone au : 04 69 32 44 31 de 14h00 à 17h00 du mardi au vendredi, hors jours fériés et par mail du lundi au dimanche sur contact@mineralcreation.fr"
   },
   {
    "t": "p",
    "text": "Dans l’hypothèse de l’exercice du droit de rétractation, vous pouvez demander soit le remboursement des sommes encaissées soit un échange d’un montant équivalent aux sommes versées, ou le cas échéant, avec un complément bancaire. Ce droit de rétraction s’exerce sans pénalité. Toutefois, les frais restent à votre charge mais peuvent être sur demande remboursés. Vous devez vous assurer que la commande pour laquelle vous vous rétractez est renvoyée complète dans le bon délai. En cas d’exercice du droit de rétractation, nous ferons tous nos efforts afin de vous rembourser dans un délai de 15 jours suivant la réception du retour. Vous serez alors remboursé par chèque ou par paiement soit sur votre compte bancaire soit par paypal sur votre compte paypal."
   },
   {
    "t": "h2",
    "text": "Taxes et exportations"
   },
   {
    "t": "p",
    "text": "Toute commande sera facturée toutes taxes comprises (TTC). Pour les entreprises la TVA est récupérable. L’entreprise MINERAL CREATION est soumise à TVA de 20% SOUS LE NUMERO DE TVA INTRA:FR5451311439700021."
   },
   {
    "t": "p",
    "text": "Vous devez prendre en considération le fait que, dans le cadre de la délocalisation d'une commande ou d'un produit vers un autre pays que la France métropolitaine, vous demeurez l'importateur (ou l'acquéreur intra-communautaire) du ou des produits concernés. Les droits de douanes, taxes locales, droits d'importation, ou taxes d'Etat susceptibles d'être exigés sont sous votre responsabilité. Vous devez vous renseigner auprès des autorités locales de votre résidence sur les conditions d'entrée des produits commandés et vous devez effectuer toute déclaration et/ou paiement correspondants auprès des organismes compétents du pays concerné."
   },
   {
    "t": "p",
    "text": "En outre, vous devez vérifier auprès des autorités locales les possibilités d'importation ou d'utilisation des produits ou services que vous envisagez d'acheminer. Vous devez aussi vous assurer que les spécificités techniques propres au constructeur respectent la législation du pays concerné. Si vous ne respectez pas la législation du pays où vous aurez introduit les produits, nous ne pourrons en être tenus pour responsable. Particulièrement, si vous vous faites livrer ailleurs que sur le territoire français, vous êtes tenus de procéder, auprès des autorités de votre territoire, au paiement de toute taxe, redevance ou rémunération dues au titre de la copie privée ou plus largement des droits de propriété intellectuelle. Vous devez donc vous renseigner sur la soumission du produit commandé à cette éventuelle taxe, redevance ou rémunération, le montant de celle-ci ainsi que les modalités de sa déclaration et de son paiement auprès des autorités désignées par la loi de votre lieu de livraison."
   },
   {
    "t": "h2",
    "text": "Mentions légales & responsabilités"
   },
   {
    "t": "h2",
    "text": "Exonération des responsabilités : les cas de force majeure"
   },
   {
    "t": "p",
    "text": "Sont considérés comme cas fortuit ou force majeure exonératoires de responsabilité tous faits ou circonstances irrésistibles, imprévisibles et indépendants de la volonté des parties. Dans de telles circonstances, un rapprochement est à privilégier afin d'examiner l'incidence de l'événement et convenir des conditions dans lesquelles l'exécution du contrat sera poursuivie."
   },
   {
    "t": "h2",
    "text": "Droits de propriété intellectuelle : quelles sont les limites ?"
   },
   {
    "t": "p",
    "text": "L'acheteur s'engage à respecter l'ensemble des droits de propriété intellectuelle de la l’entreprise MINERAL CREATION dont il déclare avoir parfaite connaissance. L'acheteur s'interdit de reproduire ou faire reproduire, en totalité ou en partie, les marques, dessins et modèles, publications protégées par le droit d'auteur ou tout autre élément de propriété industrielle dont MINERAL CREATION est titulaire sans l'autorisation expresse de cette dernière, sous peine de poursuites, et/ou de transmettre à des tiers toute information de quelque nature que ce soit permettant la reproduction totale ou partielle de ces droits. MINERAL CREATION ne fournit à l'acheteur aucune garantie d'éviction s'agissant des droits de propriété intellectuelle de tiers (brevet, dessins ou modèle, marque, droit d'auteur) et ne pourra voir sa responsabilité engagée à ce titre."
   },
   {
    "t": "p",
    "text": "Logiciels : L'ensemble des programmes informatiques fournis par MINERAL CREATION, formant tout ou partie des produits, demeure la propriété exclusive de MINERAL CREATION. L'acheteur s'interdit de reproduire, éditer, modifier ou réviser ces programmes."
   },
   {
    "t": "h2",
    "text": "Droit d'utilisation des produits en général : quelles sont les limites ?"
   },
   {
    "t": "p",
    "text": "Nos droits d'utilisation des logiciels ainsi que ceux que nous distribuons, vous sont accordés à titre non exclusif, personnel et non transmissible, conformément au Code de la Propriété Intellectuelle. Toutefois, au titre de l'article L.122-6-1 de ce Code, vous disposez, en tant qu'acquéreur, d'un droit de reproduction pour l'établissement d'une copie de sauvegarde, et dans ce but uniquement, lorsque celle-ci est nécessaire pour préserver l'utilisation du logiciel. En tout état de cause, vous vous engagez à respecter le droit de propriété que l'auteur du logiciel conserve sur son œuvre. En aucun cas, la responsabilité de l’entreprise MINERAL CREATION ne saurait être recherchée en cas d'utilisation non conforme aux règles en vigueur des produits livrés."
   },
   {
    "t": "h2",
    "text": "Litige et contestation"
   },
   {
    "t": "p",
    "text": "Les litiges qui pourraient intervenir entre les parties dans le cadre de la présente convention relèveront des tribunaux compétents dans le ressort du siège social de l’entreprise MINERAL CREATION"
   },
   {
    "t": "h2",
    "text": "Loi informatique, fichiers et libertés : quels sont vos droits ?"
   },
   {
    "t": "p",
    "text": "Conformément à la loi française 'Informatique et libertés' n°78-17 du 6 janvier 1978, vous disposez d'un droit d'accès et de rectification aux données vous concernant et vous pouvez exercer ce droit en envoyant un courrier à l'adresse suivante : MINERAL CREATION 50 RUE GENERAL DE GAULLE 69530 BRIGNAIS. En fonction de vos choix émis lors de la création ou de la consultation de votre compte, vous serez susceptibles de recevoir des offres de notre entreprise. Si vous ne le souhaitez plus, vous pouvez à tout moment nous en faire la demande via votre espace client ou en nous écrivant à l'adresse ci-dessus."
   },
   {
    "t": "h2",
    "text": "Vente internationale : application de la loi française"
   },
   {
    "t": "p",
    "text": "Tout différend auquel la commande pourrait donner lieu, concernant par exemple l'exécution, l'interprétation, la validité ou son annulation sera régi au fond par le droit français (pour les règles de formes, comme les règles de fond)."
   },
   {
    "t": "h2",
    "text": "Propriétés et vertus des minéraux"
   },
   {
    "t": "p",
    "text": "Toutes les informations sur les minéraux et leurs propriétés présentées sur ce site n'ont pas été prouvées par la science ni par la médecine."
   },
   {
    "t": "p",
    "text": "Les minéraux sont soumis à l'application des articles L. 5122-15, L. 5422-12, L. 5422-14 et R. 5122-23 à R. 5122-26 du code de la santé publique, la publicité pour un objet, appareil ou méthode présenté comme bénéfique pour la santé lorsqu'il n'est pas établi que le dit objet, appareil ou méthode possède les propriétés annoncées. L'usage des pierres pour se soigner et pour le bien-être suppose que l'utilisateur se soit clairement informé sur cette pratique. La lithothérapie n'est pas reconnue comme une science et ne peut se substituer à la médecine ou à un diagnostic médical. MINERAL CREATION décline toute responsabilité en cas de mauvais usage de ces derniers. Attention à la toxicité de certaines pierres. Ne pas ingérer les minéraux. « Les informations contenues sur le site bijouxetmineraux.com ont été sélectionnées dans la littérature existante aussi bien française qu’étrangère. Elles n’ont pas pour but de remplacer un diagnostic médical. Les minéraux ne doivent pas être ingérés. MINERAL CREATION décline toute responsabilité du mauvais usage des minéraux et de leur toxicité possible. Les informations dans ce dépliant ne peuvent remplacer les conseils de votre médecin ni ses remèdes »."
   },
   {
    "t": "h2",
    "text": "Conseils divers"
   },
   {
    "t": "p",
    "text": "Attention aux liens vers d'autres sites ! Des liens hypertextes peuvent renvoyer vers d'autres sites que celui de « www.bijouxetmineraux.com ».Nous ne sommes pas responsables d'un non-respect par ces sites des dispositions légales ou réglementaires en vigueur. Pour tout problème que vous rencontrerez, veuillez prendre contact avec les responsables du site en question"
   }
  ]
 },
 "confidentialite": {
  "title": null,
  "blocks": [
   {
    "t": "p",
    "text": "Les dispositions ici présentes établissent la politique de confidentialité du site www.bijouxetmineaux.com(ci-après dénommé « le Site ») par :"
   },
   {
    "t": "p",
    "text": "La société MINERAL CREATION 50 rue Général de Gaulle 69530 BRIGNAIS, responsable du traitement de vos Données Personnelles (« nous ») prend très au sérieux la vie privée de toute personne qui visite notre boutique en ligne de Minéral Création , www.bijouxetmineraux.com (le « Site Web ») et plus largement de toute personne qui nous transmet des Données Personnelles (terme défini ci-après) la concernant, à l’occasion d’un contact avec notre marque."
   },
   {
    "t": "p",
    "text": "Nous traiterons toujours vos Données Personnelles conformément à la réglementation applicable en France et dans l’Union européenne dans le domaine de la protection des données à caractère personnel (« réglementation Informatique et libertés »), incluant notamment :"
   },
   {
    "t": "p",
    "text": "La loi relative à l’informatique, aux fichiers et aux libertés n° 78-17 du 6 janvier 1978 modifiée et ses éventuelles mises à jour ;"
   },
   {
    "t": "p",
    "text": "La Directive 95/46/CE du Parlement européen et du Conseil, du 24 octobre 1995, relative à la protection des personnes physiques à l’égard du traitement des données à caractère personnel et à la libre circulation de ces données, applicable jusqu’au 25 mai 2018 ;"
   },
   {
    "t": "p",
    "text": "Le Règlement (UE) 2016/679 du Parlement européen et du Conseil du 27 avril 2016 (règlement général sur la protection des données) abrogeant la Directive 95/46/CE, applicable à partir du 25 mai 2018 ;"
   },
   {
    "t": "p",
    "text": "Le cas échéant, les textes adoptés au sein de l’Union européenne et les lois locales susceptibles de s’appliquer aux données à caractère personnel traitées dans le cadre du Contrat ;"
   },
   {
    "t": "p",
    "text": "Les textes et décisions émanant d’autorités de contrôle, notamment de la Commission nationale de l’Informatique et des libertés (Cnil) ;"
   },
   {
    "t": "p",
    "text": "La présente politique de protection de la vie privée fait partie intégrante de nos Conditions Générales de Vente à consulter sur notre boutique en lignewww.bijouxetmineraux.com. En utilisant le Site Web, en passant des commandes, en achetant dans les Boutiques, en contactant notre service clients ou en vous inscrivant dans notre base de prospects, vous acceptez explicitement l’utilisation de vos Données Personnelles en accord avec cette politique de protection de la vie privée. Cette même politique de protection de la vie privée s’applique à chaque fois que vous nous transmettez vos Données Personnelles et à tous les traitements que nous pouvons réaliser sur ces dernières."
   },
   {
    "t": "h2",
    "text": "Vos données personnelles"
   },
   {
    "t": "p",
    "text": "Le terme « Données Personnelles » désigne toute information vous concernant qui vous rend directement ou indirectement personnellement identifiable, notamment vos nom, prénom, adresse, numéro de téléphone, adresse de courriel, données bancaires, identifiant, mot de passe, cookies, adresse IP et autres informations qui permettent votre identification et que vous mettez à notre disposition à tout moment."
   },
   {
    "t": "h2",
    "text": "La collecte de vos données personnelles"
   },
   {
    "t": "p",
    "text": "Nous pouvons être amenés à traiter vos Données Personnelles pour satisfaire aux finalités suivantes :"
   },
   {
    "t": "ul",
    "items": [
     "traiter et exécuter les commandes que vous passez par le Site Web ou par téléphone, y compris la gestion de vos paiements ;",
     "traiter et résoudre toutes vos réclamations ou questions relatives à vos commandes passées ou futures, à votre compte client ou à notre marque ;",
     "suivre, développer et améliorer le Site Web et votre utilisation du Site Web ;",
     "analyser votre comportement sur le Site Web ou dans les Boutiques et vos réactions à nos campagnes marketing afin d’améliorer ou de personnaliser les produits et les services que nous vous proposons ;",
     "gérer la création et la maintenance de votre compte client, notamment en vous proposant de nouvelles fonctionnalités ou de nouveaux services ;",
     "vous envoyer des informations et des offres commerciales, concernant des produits et services existants ou nouveaux en relation avec la marque MINERAL CREATION et son univers ;",
     "vous proposer un service et des offres personnalisés, par e-mail, par téléphone ou sur le Site Web."
    ]
   },
   {
    "t": "h2",
    "text": "Newsletter"
   },
   {
    "t": "p",
    "text": "Vous pouvez vous inscrire à la Newsletter MINERAL CREATION et ainsi choisir d’être informés, à intervalle régulier des offres proposées sur le Site Web."
   },
   {
    "t": "p",
    "text": "Vous avez à tout moment la possibilité de vous désabonner en cliquant sur le lien prévu à cet effet situé en bas de chacune des newsletters."
   },
   {
    "t": "h2",
    "text": "La transmission de vos données personnelles à des tiers"
   },
   {
    "t": "p",
    "text": "Nous ne transmettons à personne vos Données Personnelles. Elles restent interne à bijouxetmineraux.com et a Minéral Création."
   },
   {
    "t": "h2",
    "text": "Vos droits"
   },
   {
    "t": "p",
    "text": "Conformément à la Règlementation Applicable, vous disposez de la faculté d’exercer les droits suivants:"
   },
   {
    "t": "ul",
    "items": [
     "Le droit d’accès à vos données,",
     "Le droit de rectification et le droit à l’effacement de vos données (droit à l’oubli),",
     "Le droit à la limitation du traitement de vos données,",
     "Le droit à la portabilité de vos données,",
     "Le droit d’opposition au traitement de vos données,",
     "Le droit de définir des directives relatives au sort de vos données après votre décès."
    ]
   },
   {
    "t": "p",
    "text": "Afin d’exercer ces droits, vous pouvez nous contacter en utilisant l’un des moyens de communication suivants : par courrier postal, accompagné d’une copie d’un titre d’identité, à l’attention du Service Client, à l’adresse suivante : MINERAL CREATION 50 rue General de Gaulle 69530 BRIGNAIS"
   },
   {
    "t": "p",
    "text": "Vous disposez également du droit d’introduire une réclamation auprès d’une autorité de contrôle compétente (CNIL)."
   },
   {
    "t": "p",
    "text": "Conformément aux articles L.223-1 et suivants du code de la consommation, vous pouvez à tout moment vous inscrire sur la liste d’opposition au démarchage téléphonique : par Internet sur le site www.bloctel.gouv.fr"
   },
   {
    "t": "h2",
    "text": "La sécurité des données"
   },
   {
    "t": "p",
    "text": "Nous avons mis en place et assurons la maintenance de toutes les protections adaptées garantissant que nos procédures internes en matière de sécurité de vos Données Personnelles sont conformes aux réglementations en vigueur. Nous faisons également tous les efforts nécessaires pour assurer que les tiers qui travaillent avec nous, sous contrat, en tant que prestataires, pour rendre ce Site Web et son contenu disponibles pour vous et pour exécuter vos commandes (y compris par notre service de commande par téléphone), assurent une protection adéquate des Données Personnelles auxquelles ils ont accès. Nous limitons l’accès aux Données Personnelles vous concernant à des employés soumis à des obligations de confidentialité adaptées, et dont nous pensons que leur contact avec ces Données Personnelles est justifié dans le cadre de leurs attributions et/ou pour vous fournir des produits et services."
   },
   {
    "t": "p",
    "text": "Nous procéderons à toutes les démarches nécessaires pour assurer le traitement sécurisé de vos Données Personnelles. Nous prendrons plus particulièrement des mesures de précaution pour protéger vos Données Personnelles contre des pertes ou abus, et nous utiliserons des procédures de sécurité pour empêcher tout accès non autorisé à ces Données Personnelles. Toutes les Données Personnelles que nous collectons sont stockées sur un serveur offrant toutes les garanties de sécurité et sont conservées pendant une durée n’excédant pas la durée nécessaire à la réalisation des objectifs figurant ci-avant."
   },
   {
    "t": "h2",
    "text": "Cookies"
   },
   {
    "t": "p",
    "text": "Lorsque vous visitez le Site Web, nous placerons éventuellement de petites informations sur votre ordinateur connues sous le nom de « cookies », qui seront stockées par votre navigateur sur votre disque dur. Les cookies nous aident de différentes façons. Nous utilisons des cookies pour nous permettre de mieux agencer le Site Web ou l’information concernant nos produits et pour rendre cette information plus pertinente au regard de vos intérêts ou de vos préférences. Les cookies nous permettent de savoir qui a visité quelles pages et publicités, de déterminer les fréquences des visites de certaines pages, de déterminer les champs préférés du Site Web et d’orienter en général l’utilisation du Site Web. Pour en savoir plus sur notre politique de cookie,"
   },
   {
    "t": "h2",
    "text": "Durée de conservation des données"
   },
   {
    "t": "p",
    "text": "Pour les traitements de données personnelles relatifs à la gestion des clients e-commerce, des clients et des prospects, incluant notamment la gestion de la relation clients, la gestion des campagnes marketing, le suivi des e-réservations en boutique, la gestion des produits défectueux et le suivi des colis, nous appliquerons les durées de conservation suivantes :"
   },
   {
    "t": "p",
    "text": "Les Données Personnelles relatives aux clients : durée de la relation contractuelle augmentée des durées de prescription légales soit 5 ans"
   },
   {
    "t": "p",
    "text": "Les données relatives aux prospects non clients : 3 ans à compter du dernier contact actif avec notre marque"
   },
   {
    "t": "p",
    "text": "Cookies historiques d’achat et de navigation : 13 mois"
   },
   {
    "t": "p",
    "text": "Numéro et date de validité d’une carte bancaire : 15 mois suivant la date de débit"
   },
   {
    "t": "p",
    "text": "Le cryptogramme visuel de carte bancaire : Le temps de la transaction"
   },
   {
    "t": "h2",
    "text": "Liens avec d’autres sites web"
   },
   {
    "t": "p",
    "text": "Nous pourrons vous offrir des liens avec d’autres sites web. Néanmoins, nous ne serons pas responsables du contenu ou des politiques de collecte d’information sur ces sites web. Si vous visitez les sites web de tierces personnes, nous vous recommandons de vérifier leurs politiques en matière de collecte d’information et de protection de la vie privée. Nous n’acceptons aucune responsabilité à cet égard. Veuillez vérifier ces politiques avant de communiquer vos données personnelles à ces sites web."
   },
   {
    "t": "h2",
    "text": "Modification de notre politique de protection de la vie privée"
   },
   {
    "t": "p",
    "text": "Nous nous réservons le droit de modifier notre politique de protection de la vie privée, dans le respect des lois en vigueur en matière de protection des données personnelles. Dans cette hypothèse, les modifications de notre politique de protection de la vie privée seront indiquées ici même."
   },
   {
    "t": "h2",
    "text": "Nous contacter"
   },
   {
    "t": "p",
    "text": "Si vous avez des questions concernant notre politique de protection de la vie privée ou la façon dont nous utilisons vos Données Personnelles, veuillez contacter la société MINERAL CREATION, responsable du traitement de vos Données Personnelles dans le cadre de l’activité du Site Web www.bijouxetmineraux.com par mail sur contact@mineralcreation.fr."
   }
  ]
 }
}
