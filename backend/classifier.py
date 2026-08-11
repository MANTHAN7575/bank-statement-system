import re
from typing import Dict, List, Tuple
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline


class TransactionClassifier:
    """
    Hybrid Non-LLM Transaction Classifier combining Rule-Based regex keyword matching
    with a TF-IDF + Naive Bayes Machine Learning classifier fallback.
    """

    CATEGORIES = [
        "Food & Dining",
        "Income",
        "Utilities",
        "Transportation",
        "Shopping",
        "Cash Withdrawal",
        "Transfer",
        "Healthcare",
        "Investment",
        "Fuel & Auto",
        "Housing & Rent",
        "Subscriptions & Entertainment",
        "Loans & Insurance",
        "Others"
    ]

    def __init__(self):
        # 1. Initialize Rule Patterns
        self.rules: List[Tuple[str, re.Pattern]] = [
            ("Food & Dining", re.compile(
                r"\b(zomato|swiggy|ubereats|mcdonald|starbucks|restaurant|cafe|dining|food|domino|pizza|kfc|burger|bakery|diner)\b", re.IGNORECASE
            )),
            ("Income", re.compile(
                r"\b(salary|payroll|stipend|dividend|interest credit|bonus|remuneration|cashback|refund|credit interest|reimbursement)\b", re.IGNORECASE
            )),
            ("Utilities", re.compile(
                r"\b(electricity|water|gas|eb\b|bill pay|broadband|wifi|airtel|jio|vodafone|vi\b|reconnect|bescom|tata play|dish tv)\b", re.IGNORECASE
            )),
            ("Transportation", re.compile(
                r"\b(uber|ola|rapido|metro|toll|fastag|irctc|railway|bus|transport|taxi|parking|cab|flight|indigo|air india)\b", re.IGNORECASE
            )),
            ("Shopping", re.compile(
                r"\b(amazon|flipkart|myntra|ajio|retail|supermarket|grocery|reliance|dmart|d-mart|bigbasket|mall|store|bazaar|blinkit|zepto)\b", re.IGNORECASE
            )),
            ("Cash Withdrawal", re.compile(
                r"\b(atm|cash wdl|cash withdrawal|self cash|atm wdr|atm-wdl)\b", re.IGNORECASE
            )),
            ("Transfer", re.compile(
                r"\b(upi|neft|imps|rtgs|transfer|wire|p2p|phonepe|paytm|googlepay|gpay|fund transfer|trf)\b", re.IGNORECASE
            )),
            ("Healthcare", re.compile(
                r"\b(hospital|pharmacy|apollo|medplus|medical|health|doctor|clinic|lab|diagnostics|pharmeasy|1mg|dental)\b", re.IGNORECASE
            )),
            ("Investment", re.compile(
                r"\b(zerodha|groww|upstox|mutual fund|sip|stocks|securities|investment|coin|angelone|etf|nps|ppf|bse|nse)\b", re.IGNORECASE
            )),
            ("Fuel & Auto", re.compile(
                r"\b(fuel|petrol|diesel|shell|hpcl|bpcl|iocl|gas station|auto service|garage)\b", re.IGNORECASE
            )),
            ("Housing & Rent", re.compile(
                r"\b(rent|maintenance|landlord|lease|society|housing|flat maintenance)\b", re.IGNORECASE
            )),
            ("Subscriptions & Entertainment", re.compile(
                r"\b(netflix|spotify|prime video|disney|hotstar|youtube|cinema|pvr|inox|theater|apple\.com|bookmyshow)\b", re.IGNORECASE
            )),
            ("Loans & Insurance", re.compile(
                r"\b(loan|emi|insurance|policy|premium|lic|hdfc ergo|home loan|car loan|personal loan|bajaj finserv)\b", re.IGNORECASE
            ))
        ]

        # 2. Train ML Fallback Model
        self.ml_pipeline = self._train_ml_fallback()

    def _get_training_dataset(self) -> Tuple[List[str], List[str]]:
        """Returns synthetic training corpus for ML fallback classifier."""
        data = [
            # Food & Dining
            ("POS 4019 ZOMATO GURGAON", "Food & Dining"),
            ("SWIGGY BANGALORE ORDER", "Food & Dining"),
            ("STARBUCKS COFFEE INDIA", "Food & Dining"),
            ("BURGER KING MUMBAI", "Food & Dining"),
            ("DOMINOS PIZZA ONLINE", "Food & Dining"),
            ("LOCAL CAFE AND BAKEHOUSE", "Food & Dining"),

            # Income
            ("ACH CREDIT ACME CORP SALARY AUG", "Income"),
            ("INTEREST CREDIT FOR Q2", "Income"),
            ("DIVIDEND RECEIVED TCS CORP", "Income"),
            ("CASHBACK REWARD POINTS", "Income"),
            ("ANNUAL PERFORMANCE BONUS", "Income"),

            # Utilities
            ("ACH DEBIT ELECTRICITY BOARD", "Utilities"),
            ("BBPS AIRTEL BILL PAYMENT", "Utilities"),
            ("JIO RECHARGE PREPAID", "Utilities"),
            ("WATER BILL PAYMENT CITY MUNICIPAL", "Utilities"),
            ("TATA PLAY DTH SUBSCRIPTION", "Utilities"),

            # Transportation
            ("UBER TRIP MUMBAI", "Transportation"),
            ("OLA CABS PRIVATE LIMITED", "Transportation"),
            ("NHAI FASTAG RECHARGE", "Transportation"),
            ("IRCTC TICKET BOOKING", "Transportation"),
            ("METRO CARD RECHARGE", "Transportation"),

            # Shopping
            ("AMAZON PAY INDIA PVT LTD", "Shopping"),
            ("FLIPKART INTERNET PVT LTD", "Shopping"),
            ("MYNTRA DESIGNS ONLINE", "Shopping"),
            ("RELIANCE RETAIL STORE", "Shopping"),
            ("DMART SUPERSTORE DEBIT", "Shopping"),
            ("ZEPTO QUICK GROCERY", "Shopping"),

            # Cash Withdrawal
            ("ATM CASH WITHDRAWAL HDFC", "Cash Withdrawal"),
            ("ATM WDL ICICI BANK MAIN BRANCH", "Cash Withdrawal"),
            ("CASH WITHDRAWAL SELF", "Cash Withdrawal"),

            # Transfer
            ("UPI/329101/JOHN DOE/PAYMENT", "Transfer"),
            ("NEFT DEBIT TO ALICE SMITH", "Transfer"),
            ("IMPS INWARD RETAIL TRANSFER", "Transfer"),
            ("PHONEPE PAYMENT TO MERCHANT", "Transfer"),
            ("PAYTM FUND TRANSFER", "Transfer"),

            # Healthcare
            ("APOLLO PHARMACY ONLINE", "Healthcare"),
            ("MEDPLUS MEDICAL STORE", "Healthcare"),
            ("MAX HEALTHCARE HOSPITAL", "Healthcare"),
            ("DIAGNOSTIC PATH LAB TEST", "Healthcare"),

            # Investment
            ("ZERODHA BROKING LTD SIP", "Investment"),
            ("GROWW MUTUAL FUND PURCHASE", "Investment"),
            ("UPSTOX SECURITIES PVT LTD", "Investment"),
            ("HDFC MUTUAL FUND SIP DEBIT", "Investment"),

            # Fuel & Auto
            ("SHELL PETROL PUMP BANGALORE", "Fuel & Auto"),
            ("HPCL FUEL STATION PAYMENT", "Fuel & Auto"),
            ("BPCL AUTOMOBILE FUEL", "Fuel & Auto"),

            # Housing & Rent
            ("HOUSE RENT PAYMENT AUGUST", "Housing & Rent"),
            ("SOCIETY MAINTENANCE CHARGES", "Housing & Rent"),

            # Subscriptions & Entertainment
            ("NETFLIX ENTERTAINMENT MONTHLY", "Subscriptions & Entertainment"),
            ("SPOTIFY AB SWEDEN", "Subscriptions & Entertainment"),
            ("PVR CINEMAS MOVIE TICKET", "Subscriptions & Entertainment"),

            # Loans & Insurance
            ("HDFC HOME LOAN EMI DEBIT", "Loans & Insurance"),
            ("LIC OF INDIA PREMIUM PAY", "Loans & Insurance"),
            ("BAJAJ FINSERV LOAN REPAYMENT", "Loans & Insurance")
        ]

        # Fix any typo in list
        texts = [d[0] for d in data]
        labels = [d[1] for d in data]
        return texts, labels

    def _train_ml_fallback(self) -> Any:
        """Trains TF-IDF + MultinomialNB model."""
        texts, labels = self._get_training_dataset()
        pipeline = make_pipeline(
            TfidfVectorizer(ngram_range=(1, 2), min_df=1, max_features=1000),
            MultinomialNB(alpha=0.1)
        )
        pipeline.fit(texts, labels)
        return pipeline

    def classify(self, description: str, debit: float = 0.0, credit: float = 0.0) -> str:
        """
        Classifies a single transaction description.
        1. Checks Rule-based matching engine first.
        2. Inspects debit/credit context (e.g. credit > 0 without match).
        3. Uses ML Fallback model if rules do not match.
        """
        desc_clean = description.strip()
        if not desc_clean:
            return "Others"

        # Rule-Based Check
        for category, pattern in self.rules:
            if pattern.search(desc_clean):
                return category

        # Credit Context Check
        if credit > 0 and debit == 0:
            if any(term in desc_clean.lower() for term in ["sal", "pay", "credit", "refund", "interest", "bonus"]):
                return "Income"

        # ML Fallback Check
        try:
            predicted_category = self.ml_pipeline.predict([desc_clean])[0]
            # Check prediction probabilities
            probs = self.ml_pipeline.predict_proba([desc_clean])[0]
            max_prob = max(probs)
            
            if max_prob >= 0.25:
                return str(predicted_category)
        except Exception:
            pass

        return "Others"
