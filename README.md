# Healthcare API

A comprehensive healthcare management system built with Django REST Framework and React, providing secure and efficient management of patient records, appointments, and medical data. This system is designed to streamline healthcare operations, improve patient care, and ensure compliance with healthcare regulations.

## Features

### Patient Management
- **Secure Patient Registration**
  - Complete patient demographic information collection
  - Insurance information management
  - Emergency contact details
  - Consent form management
  - Document upload capability (ID, insurance cards, etc.)

- **Medical History Tracking**
  - Comprehensive medical history documentation
  - Allergies and adverse reactions tracking
  - Family medical history
  - Immunization records
  - Chronic condition management
  - Lab results and imaging studies storage

- **Prescription Management**
  - Digital prescription creation and management
  - Medication history tracking
  - Drug interaction checking
  - Refill request processing
  - Electronic prescription transmission to pharmacies

- **Appointment Scheduling**
  - Online appointment booking
  - Multiple appointment type support
  - Waitlist management
  - Cancellation and rescheduling
  - Appointment reminders via email and SMS

### Doctor Management
- **Doctor Profiles and Specialties**
  - Detailed professional profiles
  - Board certifications and licenses
  - Specialization areas
  - Education and training history
  - Professional achievements and publications

- **Appointment Management**
  - Schedule management
  - Patient queue management
  - Consultation time allocation
  - Break time scheduling
  - Availability calendar

- **Patient Assignment**
  - Patient-doctor matching
  - Case assignment
  - Referral management
  - Patient handoff documentation
  - Care team coordination

- **Prescription Creation**
  - Digital prescription writing
  - Medication dosage calculation
  - Drug interaction checking
  - Prescription history access
  - Electronic signature capability

### Appointment System
- **Real-time Scheduling**
  - Live availability checking
  - Multiple appointment type support
  - Duration-based scheduling
  - Resource allocation
  - Conflict prevention

- **Appointment Status Tracking**
  - Real-time status updates
  - Wait time monitoring
  - Check-in/check-out tracking
  - No-show management
  - Follow-up scheduling

- **Reminder Notifications**
  - Automated appointment reminders
  - Multiple notification channels (email, SMS, push)
  - Customizable reminder timing
  - Confirmation requests
  - Cancellation notifications

- **Calendar Integration**
  - Google Calendar sync
  - Outlook integration
  - iCal support
  - Calendar sharing
  - Availability publishing

### Prescription Management
- **Digital Prescription Creation**
  - Electronic prescription writing
  - Digital signature support
  - Medication database integration
  - Dosage calculation tools
  - Prescription templates

- **Medication Tracking**
  - Medication history
  - Current medications list
  - Medication reconciliation
  - Adverse reaction monitoring
  - Compliance tracking

- **Dosage Management**
  - Precise dosage calculation
  - Frequency scheduling
  - Duration tracking
  - Special instructions
  - Pediatric dosing support

- **Prescription History**
  - Complete prescription archive
  - Refill history
  - Medication changes tracking
  - Prescription analytics
  - Compliance reports

### Security Features
- **JWT Authentication**
  - Secure token-based authentication
  - Token refresh mechanism
  - Session management
  - Multi-factor authentication
  - Device tracking

- **Role-based Access Control**
  - Granular permission system
  - Role hierarchy
  - Access audit logging
  - Temporary access grants
  - Emergency access protocols

- **Data Encryption**
  - End-to-end encryption
  - Secure data transmission
  - Encrypted data storage
  - Key management
  - Regular security audits

- **HIPAA Compliance**
  - PHI protection
  - Audit trails
  - Data backup
  - Breach notification
  - Privacy policy enforcement

## Tech Stack

### Backend
- Python 3.8+
- Django 4.2
- Django REST Framework
- PostgreSQL
- JWT Authentication
- Celery (for async tasks)

### Frontend
- React 18
- Material-UI
- Redux Toolkit
- React Router
- Axios

## Prerequisites

- Python 3.8 or higher
- Node.js 16 or higher
- PostgreSQL
- Redis (for Celery)

## Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/healthcare-api.git
cd healthcare-api
```

2. Set up the backend:
```bash
# Create and activate virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser
```

3. Set up the frontend:
```bash
cd frontend
npm install
```

## Running the Application

1. Start the backend server:
```bash
python manage.py runserver
```

2. Start the frontend development server:
```bash
cd frontend
npm start
```

3. Start Celery worker (for background tasks):
```bash
celery -A healthcare_api worker -l info
```

## API Documentation

The API documentation is available at `/api/docs/` when running the server.

### Key Endpoints

- `/api/patients/` - Patient management
- `/api/doctors/` - Doctor management
- `/api/appointments/` - Appointment scheduling
- `/api/prescriptions/` - Prescription management
- `/api/medical-history/` - Medical history records

## Security

- All API endpoints are protected with JWT authentication
- Role-based access control implemented
- Data encryption at rest and in transit
- Regular security audits and updates

## Testing

Run the test suite:
```bash
python manage.py test
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, please open an issue in the GitHub repository or contact the development team.

## Acknowledgments

- Django REST Framework team
- React team
- All contributors and maintainers 