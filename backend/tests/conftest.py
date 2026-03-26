import pytest


@pytest.fixture
def sample_sms_hdfc_debit():
    return "Rs.1500.00 debited from a/c **4321 on 26-03-26 to VPA swiggy@upi(UPI Ref No 123456789)"


@pytest.fixture
def sample_sms_icici_credit():
    return "Acct XX5678 credited with Rs 50,000.00 on 26-Mar-26 Info: NEFT/salary"


@pytest.fixture
def sample_sms_sbi_debit():
    return "Your a/c no. XX9876 is debited for Rs.2,345.00 on 26Mar26 transfer to BigBasket"
