// All route stylesheets, imported eagerly in the exact order they used to be
// pulled in by App.tsx's static imports. Routes are now lazy-loaded (JS only);
// keeping the CSS here preserves the original cascade order (component CSS
// before Bootstrap) so code-splitting doesn't change how anything looks.
import './Navbar.css';
import './Footer.css';
import './Home.css';
import './Snowfall.css';
import '../components/Package/styles/CostingComponent.css';
import '../components/Package/styles/ItineraryComponent.css';
import '../components/Package/styles/PackageDetail.css';
import '../components/Package/styles/FeaturedPackages.css';
import '../components/Package/styles/PackageList.css';
import '../components/Blog/styles/BlogList.css';
import '../components/Blog/styles/BlogDetail.css';
import './BookingHome.css';
import '../components/Booking/styles/TripDetails.css';
import '../components/Booking/styles/UserInfoForm.css';
import '../components/Booking/styles/BookingForm.css';
import '../components/Booking/styles/BookingSuccess.css';
import '../components/Auth/styles/Login.css';
import '../components/Auth/styles/SignUp.css';
import './NotFound.css';
import './AboutUs.css';
import './RefundPolicy.css';
import './Terms.css';
