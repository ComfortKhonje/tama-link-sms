const MockSmsProvider = require('./MockSmsProvider');

// In the future, we can switch based on ENV variable
// const AfricaTalkingProvider = require('./AfricaTalkingProvider');

const getSmsProvider = () => {
    // Check ENV, default to Mock
    if (process.env.SMS_PROVIDER === 'AFRICASTALKING') {
        // return new AfricaTalkingProvider(); // Not implemented yet
    }
    return new MockSmsProvider();
};

module.exports = getSmsProvider();
