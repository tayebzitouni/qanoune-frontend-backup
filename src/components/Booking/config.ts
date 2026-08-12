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
 * Booking is being consolidated onto /reservation instead, against a
 * platform-wide consultation type. Nothing here is deleted — BookingWidget and
 * its steps are intact, so re-enabling per-professional booking is this one
 * flag, once professionals can actually publish availability.
 */
export const BOOKING_FROM_PROFILE_ENABLED = false
