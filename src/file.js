const bankAccount = {
  owner: "Tola",
  balance: 0,

  // Method to deposit money
  deposit: function(amount) {
    this.balance += amount; // 'this' refers to bankAccount
  },

  // Method to withdraw money
  withdraw: function(amount) {
    this.balance -= amount; // 'this' refers to bankAccount
  }
};

// Test the methods
bankAccount.deposit(500);   // Add 500
bankAccount.withdraw(200);  // Subtract 200

console.log(bankAccount);
