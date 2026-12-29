# Healthcare Portal API

**A small records system, and the access tests that showed it was wide open.**

Patients, doctors and administrators share one API built with Django REST Framework, with a React front end. The interesting part is not the features. It is what happened when I tested who could read whose records.

## What the tests found

I wrote 17 tests that log in as each kind of person and try every door. On the original code, 14 failed.

| Who | What they could do | Now |
| --- | --- | --- |
| A logged-out visitor | List every patient, with date of birth and insurance details | Must log in |
| Any patient | List every user and every other patient | Sees only their own records |
| Any patient | Make themselves an administrator | Role changes need an administrator |
| Any patient | Edit their own prescriptions and medical history | Read only |
| Any patient | Edit or delete doctors, and see their home address | Not possible, and private details are hidden |
| Any doctor | Read every patient's medical history | Only patients they have an appointment with or a prescription for |
| Anyone | Fail to log in at `/api/users/login/`, because it asked them to log in first | Works, and logging out ends the session |

The cause was one common mistake. The rule "is this record yours?" was only checked when opening a single record, never when listing them. It is like locking every folder but leaving the full list of names on the front desk.

## What it does

- Records for patients, doctors, appointments, prescriptions and medical history
- Login with JWT tokens, and three roles: patient, doctor, administrator
- An audit log entry when a patient, doctor, appointment, prescription or history record is created
- A React front end with a dashboard and pages for patients, appointments, prescriptions and medical history

An earlier version of this README listed features that were never built, including encryption, HIPAA compliance, reminders, calendar sync and drug interaction checks. They have been removed.

## Run it

Needs Python 3.10 or later.

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
export DJANGO_DEBUG=true
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

It uses SQLite unless you set `POSTGRES_DB`. See `.env.example` for every setting. Without debug mode, it will not start until you set a private `DJANGO_SECRET_KEY`.

The front end, in a second terminal:

```bash
cd frontend
npm install
npm start
```

## Test it

```bash
python manage.py test
```

## Main addresses

| Address | Who can use it |
| --- | --- |
| `/api/token/`, `/api/token/refresh/` | Anyone, to log in |
| `/api/patients/`, `/api/prescriptions/`, `/api/medical-history/` | Patients read their own. Doctors read and write their own patients'. Administrators, all |
| `/api/appointments/` | Patients and doctors, their own. Administrators, all |
| `/api/doctors/` | Anyone logged in can read. Administrators can change |
| `/api/users/` | Your own account. Administrators, all |
| `/api/audit-logs/` | Administrators |

## Limitations

- **Do not store real health data in it.** It has had no outside security review and does not meet HIPAA.
- The audit log records creation only. It does not record who viewed, changed or deleted something, which is what an investigator would need most.
- Any doctor can book an appointment for any patient through an administrator, and that alone opens the patient's records to them. A real system would record consent.
- There is no limit on login attempts.
- Accounts created through the API have no password until an administrator sets one.
- The front end has no tests, and its audit log, doctor and patient dashboard pages are placeholders.

Built by Abdoul Kader Camara
