from rest_framework.decorators import api_view
from rest_framework.response import Response
from geopy.geocoders import Nominatim
from geopy.distance import geodesic
import datetime

def decimal_to_hhmm(decimal_time):
    hours = int(decimal_time)
    minutes = int(round((decimal_time - hours) * 60))
    if minutes == 60:
        hours += 1
        minutes = 0
    return f"{hours:02d}:{minutes:02d}"

def round_15(val):
    return round(val * 4) / 4.0

@api_view(['POST'])
def calculate_route(request):
    data = request.data
    current_loc = data.get('currentLocation', 'Chicago').strip()
    pickup_loc = data.get('pickupLocation', 'Detroit').strip()
    dropoff_loc = data.get('dropoffLocation', 'New York').strip()

    geolocator = Nominatim(user_agent="eld_advanced_hos_en")
    try:
        loc1 = geolocator.geocode(current_loc)
        loc2 = geolocator.geocode(pickup_loc)
        loc3 = geolocator.geocode(dropoff_loc)
        
        coords1 = [loc1.latitude, loc1.longitude] if loc1 else [41.87, -87.62]
        coords2 = [loc2.latitude, loc2.longitude] if loc2 else [42.33, -83.04]
        coords3 = [loc3.latitude, loc3.longitude] if loc3 else [40.71, -74.00]
        
        dist1 = round(geodesic(coords1, coords2).miles * 1.2, 1)
        dist2 = round(geodesic(coords2, coords3).miles * 1.2, 1)
        
        if current_loc.lower() == pickup_loc.lower() or dist1 < 5.0:
            dist1 = 0.0
            
        total_dist = dist1 + dist2
        coords = [coords1, coords2, coords3]
    except:
        coords = [[41.87, -87.62], [42.33, -83.04], [40.71, -74.00]]
        dist1, dist2, total_dist = 0.0, 1800.0, 1800.0

    SPEED_MPH = 49.71 

    stages = []
    
    if dist1 > 0:
        stages.append({"type": "drive", "dist": dist1, "desc": f"Driving to Pickup: {pickup_loc}"})
        
    stages.append({"type": "action", "duration": 1.0, "status": "ON DUTY", "desc": f"Loading at: {pickup_loc}"})
    stages.append({"type": "drive", "dist": dist2, "desc": f"Driving to Dropoff: {dropoff_loc}"})
    stages.append({"type": "action", "duration": 1.0, "status": "ON DUTY", "desc": f"Unloading at: {dropoff_loc}"})

    global_events = []
    
    def add_global_event(status, duration, remark):
        if duration > 0:
            global_events.append({"status": status, "duration": duration, "remark": remark})

    daily_drive = 0.0          
    drive_since_break = 0.0    
    dist_since_fuel = 0.0      

    for stage in stages:
        if stage["type"] == "action":
            add_global_event(stage["status"], stage["duration"], stage["desc"])
            if stage["duration"] >= 0.5:
                drive_since_break = 0.0
        
        elif stage["type"] == "drive":
            rem_dist = stage["dist"]
            while rem_dist > 0:
                time_to_11 = 11.0 - daily_drive
                time_to_8 = 8.0 - drive_since_break
                time_to_fuel = (500.0 - dist_since_fuel) / SPEED_MPH
                time_to_dest = rem_dist / SPEED_MPH

                raw_chunk = min(time_to_11, time_to_8, time_to_fuel, time_to_dest)
                chunk = round_15(raw_chunk)

                if chunk <= 0 and rem_dist > 0:
                    chunk = 0.25
                    
                chunk = min(chunk, 11.0 - daily_drive, 8.0 - drive_since_break)

                if chunk > 0:
                    add_global_event("DRIVING", chunk, stage["desc"])
                    rem_dist -= chunk * SPEED_MPH
                    dist_since_fuel += chunk * SPEED_MPH
                    daily_drive += chunk
                    drive_since_break += chunk

                if rem_dist > 0.1: 
                    if daily_drive >= 11.0:
                        add_global_event("OFF DUTY", 10.0, "10-Hour Mandatory Rest")
                        daily_drive = 0.0
                        drive_since_break = 0.0
                    
                    elif dist_since_fuel >= 490.0 or drive_since_break >= 8.0:
                        add_global_event("ON DUTY", 0.5, "Fueling & 30-Min Break")
                        dist_since_fuel = 0.0
                        drive_since_break = 0.0

    days_data = []
    current_day_events = []
    day_time = 0.0
    day_index = 0
    totals = {"OFF_DUTY": 0.0, "SLEEPER": 0.0, "DRIVING": 0.0, "ON_DUTY": 0.0}

    def finalize_day(is_last_day=False):
        nonlocal current_day_events, day_time, day_index, totals
        
        if len(current_day_events) > 0: 
            days_data.append({
                "day_number": day_index + 1,
                "log_events": list(current_day_events),
                "totals": {k: round(v, 2) for k, v in totals.items()},
                "date": (datetime.datetime.now() + datetime.timedelta(days=day_index)).strftime("%m/%d/%Y") # US Format
            })
            
        current_day_events.clear()
        day_time = 0.0
        day_index += 1
        totals = {"OFF_DUTY": 0.0, "SLEEPER": 0.0, "DRIVING": 0.0, "ON_DUTY": 0.0}

    for i, ev in enumerate(global_events):
        rem_duration = ev["duration"]
        is_last_event = (i == len(global_events) - 1)
        
        while rem_duration > 0.01:
            can_fit = 24.0 - day_time
            chunk = min(rem_duration, can_fit)

            if chunk > 0:
                start_t = day_time
                end_t = day_time + chunk
                current_day_events.append({
                    "start": round(start_t, 2),
                    "end": round(end_t, 2),
                    "startStr": decimal_to_hhmm(start_t),
                    "endStr": decimal_to_hhmm(end_t) if end_t < 23.99 else "24:00",
                    "status": ev["status"],
                    "remark": ev["remark"]
                })
                totals[ev["status"].replace(" ", "_")] += chunk
                day_time += chunk
                rem_duration -= chunk

            if day_time >= 23.99 and not (is_last_event and rem_duration < 0.01):
                finalize_day(is_last_day=False)

    if day_time > 0.01:
        finalize_day(is_last_day=True)

    return Response({
        "driver_name": "MUHAMMEDSINAN GURSES",
        "truck_no": "TRK-001",
        "origin": current_loc,
        "destination": dropoff_loc,
        "total_distance": round(total_dist, 1),
        "days": days_data,
        "coordinates": coords
    })