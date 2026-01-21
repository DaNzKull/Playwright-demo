import { faker } from '@faker-js/faker';

export interface ITestUser {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postcode: string;
  phone: string;
}

export interface ITestCreditCard {
  number: string;
  name: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
}

export class TestDataGenerator {
  static generateUser(): ITestUser {
    return {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      email: faker.internet.email(),
      password: this.generateSecurePassword(),
      address: faker.location.streetAddress(),
      city: faker.location.city(),
      state: faker.location.state(),
      country: faker.location.country(),
      postcode: faker.location.zipCode(),
      phone: faker.phone.number(),
    };
  }

  static generateCreditCard(): ITestCreditCard {
    const currentYear = new Date().getFullYear();
    return {
      number: faker.finance.creditCardNumber(),
      name: faker.person.fullName(),
      expiryMonth: faker.number.int({ min: 1, max: 12 }).toString().padStart(2, '0'),
      expiryYear: faker.number.int({ min: currentYear, max: currentYear + 5 }).toString(),
      cvv: faker.finance.creditCardCVV(),
    };
  }

  static generateRandomString(length: number): string {
    return faker.string.alphanumeric(length);
  }

  static generateRandomNumber(min: number, max: number): number {
    return faker.number.int({ min, max });
  }

  static generateRandomEmail(): string {
    return faker.internet.email();
  }

  static generateRandomPhoneNumber(): string {
    return faker.phone.number();
  }

  static generateSecurePassword(length: number = 12): string {
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const special = '!@#$%^&*()';

    let password = '';
    password += uppercase[Math.floor(Math.random() * uppercase.length)];
    password += lowercase[Math.floor(Math.random() * lowercase.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += special[Math.floor(Math.random() * special.length)];

    const allChars = uppercase + lowercase + numbers + special;
    for (let i = password.length; i < length; i++) {
      password += allChars[Math.floor(Math.random() * allChars.length)];
    }

    // Shuffle password
    return password
      .split('')
      .sort(() => Math.random() - 0.5)
      .join('');
  }

  static generateRandomDate(start?: Date, end?: Date): Date {
    return faker.date.between({
      from: start || new Date('2020-01-01'),
      to: end || new Date(),
    });
  }

  static generateCompanyName(): string {
    return faker.company.name();
  }

  static generateProductName(): string {
    return faker.commerce.productName();
  }

  static generatePrice(min: number = 10, max: number = 1000): number {
    return faker.number.float({ min, max, multipleOf: 0.01 });
  }
}
