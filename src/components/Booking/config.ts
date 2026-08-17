/**
 * Whether a visitor can book from a professional's directory page.
 *
 * Turned off deliberately. The per-professional flow works, but it depends on
 * each professional having consultation types and real availability, and none
 * of that is set up yet: the back end creates the `consultation_type` table but
 * no migration or seed inserts a row, and there is no endpoint for a
 * professional to declare their hours or tariffs. Every profile would offer an
 * empty prestation list.
 *
 * Booking is consolidated on /reservation instead, against a platform-wide
 * consultation type.
 *
 * NOTE ON RE-ENABLING. This flag no longer has a call site. It used to gate the
 * widget inside Directory/DirectoryPage, which was deleted when the annuaire was
 * rebuilt on the Qanoune Connect design — the new profile page
 * (pages/annuaire/[pid].tsx) never mounted it, because slots there could not be
 * honoured. So switching this to `true` on its own now does nothing.
 *
 * BookingWidget and its steps are still here, intact and tested, because the
 * work is sound and only the data is missing. Restoring per-professional booking
 * means mounting <BookingWidget> on the new profile page — its aside is the
 * natural place — behind this flag. See backend issue #101, "gestion des
 * disponibilités par le professionnel".
 */
export const BOOKING_FROM_PROFILE_ENABLED = false
