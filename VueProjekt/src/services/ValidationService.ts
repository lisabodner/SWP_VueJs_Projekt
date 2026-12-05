export class ValidationService {
  // mindestens minLength Zeichen (Leerzeichen am Anfang/Ende zählen nicht)
  static validateString(value: string, minLength = 1): boolean {
    return value.trim().length >= minLength
  }

  // Regulärer Ausdruck für eine E-Mail-Adresse:
  //   ^ und $   -> vor bzw. nach dem Muster darf nichts stehen
  //   [^\s@]+   -> mindestens ein Zeichen, das kein Leerzeichen und kein @ ist
  //   @         -> genau ein @
  //   \.        -> ein echter Punkt (ohne \ steht . für ein beliebiges Zeichen)
  static validateEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  }
}
