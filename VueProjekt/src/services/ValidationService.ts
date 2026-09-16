export class ValidationService {

   static validateString(value:string, minLength:number = 1){

        // === vergleicht Inhalt und Datentyp (17 === '17' -> false)
        // == vergleicht nur Inhalt (17 == '17' -> true)
        if(value === null || value === undefined) {
            return false;
        }
        value = value.trim();
        return value.length >= minLength;
    }
    static validateEmail(eMail:string) {
            if(eMail === null || eMail === undefined) {
                return false;
            }
            eMail = eMail.trim();
            // regulärer Ausdruck
            //    wird immer bei Mustervergleichen verwendet
            //    wird zwischen / / geschrieben
            //  ^ (zu Beginn des Strings) --> es drf vor dem Muster nichts stehen
            //  $ (am Ende des Strings) --> es darf nach dem Muster nichts mehr stehen
            // [] --> es muss eines der Zeichen in den eckigen Klammern vorkommen
            //      Bsp.: [0-9] --> es muss eine Ziffer vorkommen
            //      Bsp.: [a-zA-Z] --> es muss ein Buchstabe vorkommen
            //      Bsp.: [0-9a-fA-F] --> es muss eine Hexadezimalziffer vorkommen
            // [^abc] --> es darf kein a, b oder c vorkommen
            // + -> (1 bis n) es muss mindestens einmal das vorherige Zeiche oder die vorherige Grppe vorkommen
            // * -> (0 bis n) es darf beliebig oft das vorherige Zeichen oder die vorherige Gruppe vorkommen
            // ? -> (0 oder 1) es darf höchstens einmal das vorherige Zeichen oder die vorherige Gruppe vorkommen
            // \s --> es muss ein Leerzeichen vorkommen
            // @ (in unserem Bsp.) ... -> es muss genau dieses Zeichen vorkommen
            // . -> steht für ein beliebiges Zeichen (außer Zeilenumbruch)
            // Wichtig: möchte ich, dass an einer Stelle der . (Punt) vorkommt,
            // muss ich diesen mit einem \ (Backslash) escapen, da der Punkt sonst als Platzhalter für ein beliebiges Zeichen interpretiert wird


            
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            return emailRegex.test(eMail);
        }   

        // TODO: minAnzahl and Großbuchstaben, Kleinbuchstaben, Ziffern, Sonderzeichen
        // erlaubte Sonderzeichen (z.B.: !, ?, #, $, %, &, ...) -> [!?#$%&]
        static validatePassword(
            password:string, 
            passwordRetype:string, 
            minLength:number = 8,
            cntMinLowerChar: number = 1,
            cntMinUpperChar: number = 1,
            cntMinDigits: number = 2,
            cntMinSpecialChar: number =1,
            allowedSpecialChars: string = '!?#$%&') 
             {
            if(password === null || password === undefined) {
                return false;
            }
            if(passwordRetype !== '' && password !== passwordRetype) {
                return false;
            }
            if(password.length < minLength) {
                return false;
            }
            if((password.match(/[a-zäöü]/g) || []).length < cntMinLowerChar) {
                return false;
            }
            if((password.match(/[A-ZÄÖÜ]/g) || []).length < cntMinUpperChar) {
                return false;
            }
            if((password.match(/[0-9]/g) || []).length < cntMinDigits) {
                return false;
            }
            const specialCharRegex = new RegExp(`[${allowedSpecialChars}]`, 'g');
            if((password.match(specialCharRegex) || []).length < cntMinSpecialChar) {
                return false;
            }

            return true;
    }

    // weitere Methoden
}
