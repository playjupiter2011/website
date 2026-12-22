// The creator challenge: the only file to edit when a number, a date or a name changes. challenge.html reads everything from here.
// It follows the rules in the Google Doc "Creator Challenge Rules": change the Doc first, then this file.
window.CHALLENGE = {
  // true: a strip across the page says DRAFT. Set to false on the day the challenge is announced.
  draft: false,

  // The money. The first prize is paid whatever the number of sales (minSales and perSaleUnder are 0), and the page says WIN.
  // To make the full prize need a number of sales, set both, for example minSales: 230 and perSaleUnder: 4 (with fewer,
  // 4 dollars for every sale): the page then says WIN UP TO.
  prize: 1000,
  minSales: 0,
  perSaleUnder: 0,
  // Second and third place, and the counted sales each of them needs (a prize of 0: that line is not shown).
  second: 100,
  secondMin: 40,
  third: 50,
  thirdMin: 20,
  // What every finalist earns for each of their own sales, win or lose (0: nothing, and the line is not shown).
  commission: 0,
  payBy: 'PayPal or Venmo',
  payDays: 21,
  // The youngest age that may enter (0: the rules name no age, and the page says nothing about it).
  minAge: 0,

  // The dates, in Eastern time (-05:00).
  entryDeadline: '2027-01-10T23:59:00-05:00',   // the last moment to post an entry
  pickDay: '2027-01-11T12:00:00-05:00',         // the five are named
  salesFrom: '2027-01-12T00:00:00-05:00',       // sales start to count
  salesTo: '2027-02-01T23:59:00-05:00',         // sales stop counting
  resultsBy: '2027-02-04T12:00:00-05:00',       // the winner is announced by this day ('' hides that line)

  // How we find an entry. handle: the account creators tag, like '@playjupiter2011' ('' hides that step).
  hashtag: '#JupiterIncident2011Game',
  handle: '@playjupiter2011game',

  // The free clip pack (Google Drive, the game's account).
  packUrl: 'https://drive.google.com/drive/folders/1fonR8hdEsquGvJT-0E3821A3NLZ_aoGC?usp=sharing',

  // The five, once they are picked: { name: '@spookyguy', code: 'SPOOKY', url: 'https://www.tiktok.com/@spookyguy', sales: 0 }.
  // code: their referral code (letters, digits, - and _). It is the end of their link, playjupiter2011.com/?ref=SPOOKY, and what
  // a buyer can type in the CREATOR CODE box of the main page. Left out, it is their name without the @.
  // Update each one's sales here whenever you want the board on the page to move.
  finalists: []
};
