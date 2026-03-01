import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  Image, 
  TouchableOpacity, 
  StyleSheet,
  Dimensions,
  BackHandler 
} from 'react-native';
import { Video } from 'expo-av';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

// Import images

export default function Options() {
  const [scaleFactor, setScaleFactor] = useState(1.0);
  const videoRef2 = useRef(null);
  const videoRef1 = useRef(null);
  const videoRef = useRef(null);
  const router = useRouter();

  // ✅ SIMPLIFIED NAVIGATION FUNCTION - SAME AS COURSES COMPONENT
  const handleNavigateToFlashCard = () => {
    console.log('🔄 Navigating to Explore/FlashCard...');
    router.push({pathname:"/home", params:{showQuestions: "false"}});
  };

  // ✅ SIMPLIFIED BACK HANDLER - CONSISTENT BEHAVIOR
  const handleBackPress = () => {
    // Always navigate back to FlashCard/Explore
    handleNavigateToFlashCard();
    return true; // Prevent default back behavior
  };

  // ✅ FIXED BACK BUTTON HANDLER - SIMPLIFIED AND CONSISTENT
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      handleBackPress
    );

    return () => backHandler.remove();
  }, []);

  const playAudio = () => {
    // Audio playback logic here
    console.log('Play audio');
  };

  const pauseAudio = () => {
    // Audio pause logic here
    console.log('Pause audio');
  };

  const stopAudio = () => {
    // Audio stop logic here
    console.log('Stop audio');
  };

  const handleImageTouch = () => {
    playAudio();
  };

  return (
    <LinearGradient
      colors={['#fff', '#3895d3', '#000000']}
      locations={[0.03, 0.57, 0.97]}
      start={{ x: 0.5, y: 0.5 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradientContainer}
    >
      <View style={styles.container}>
        {/* ✅ SIMPLIFIED BACK BUTTON - CONSISTENT BEHAVIOR */}
        

        <ScrollView contentContainerStyle={styles.contentContainer}>
          {/* Driving Class Introduction */}
          <Text style={styles.sectionTitle}>DRIVING CLASS INTRODUCTION</Text>
          
          <View style={styles.textContainer}>
            <Text style={styles.normalText}>
              Hello everyone! Today, we embark on an exciting journey into the world of driving. 
              Whether you're a beginner eager to learn the basics or someone looking to brush up 
              on your skills, this session will guide you through essential driving concepts. 
              We'll explore everything from understanding road signs and signals to mastering 
              the art of maneuvering through traffic. Let's get ready to build confidence behind 
              the wheel and ensure a safe, enjoyable driving experience for all. Buckle up, and 
              let's hit the road!
            </Text>
          </View>

          {/* Driving Goals */}
          <Text style={styles.sectionTitle}></Text>
          
          <View style={styles.textContainer}>
            <Text style={styles.normalText}>
              The goal of driver training is to ensure that you, as the driver, are equipped with 
              the right knowledge of how to handle your vehicle and how to act appropriately when 
              using the road. Most traffic accidents are caused by human error, but this can be 
              easily prevented when the driver is adequately prepared for the traffic situation. 
              This training also ensures that you are prepared with the necessary skills to provide 
              safe and efficient transport services for goods and passengers.
            </Text>
          </View>

          {/* Fundamental Driving Skills */}
          <Text style={styles.sectionTitle}>FUNDAMENTAL DRIVING SKILLS</Text>
          
          <View style={styles.textContainer}>
            <Text style={styles.normalText}>
              The road is governed by rules and regulations that ensure order is maintained at all 
              times. These rules and regulations are derived from international, regional, and 
              Kenyan law. As a road user, you should be knowledgeable of these rules as it is the 
              initial step in ensuring that you and other road users are safe. Using the horn when 
              necessary to warn other road users:
            </Text>
          </View>

          {/* Horn Usage Rules */}
          <Text style={styles.bulletPoint}>• You may only use your car horn while your vehicle is moving and you need to warn other road users of your presence.</Text>
          <Text style={styles.bulletPoint}>• Do not use the horn when you are stationary on the road.</Text>
          <Text style={styles.bulletPoint}>• Do not use the horn at places where the 'No Hooting' sign has been placed.</Text>
          <Text style={styles.bulletPoint}>• Do not use your horn in designated areas where hooting is always prohibited, such as hospitals and schools.</Text>

          {/* Observation */}
          <Text style={styles.subSectionTitle}>Observation</Text>
          <Text style={styles.normalText}>
            When using the road, pay attention to your surroundings and stay alert whether
            you are walking, cycling, riding or driving a motor vehicle. Most accidents can
            be avoided when road users stay attentive.
          </Text>

          {/* Observation Rules */}
          <Text style={styles.subSectionTitle}>Some rules for observation include:</Text>
          <Text style={styles.bulletPoint}>• Keep your eyes moving. Do not just focus on one angle</Text>
          <Text style={styles.bulletPoint}>• Get a wide view of what is ahead and behind you. This allows you to create enough room between you and the other road users</Text>
          <Text style={styles.bulletPoint}>• When driving or riding, make use of all mirrors; the rear view and wide view mirrors</Text>
          <Text style={styles.bulletPoint}>• Pay attention to the vehicle instruments</Text>
          <Text style={styles.bulletPoint}>• Watch other road users and in particular for cyclists, motorcyclists and pedestrians</Text>
          <Text style={styles.bulletPoint}>• When passing parked cars, watch out for opening doors and exiting passengers</Text>
          <Text style={styles.bulletPoint}>• Give special attention to vulnerable road users such as children, elderly people and persons with disabilities</Text>
          <Text style={styles.bulletPoint}>• Give special attention to users of non-motorized transportation such as horses, donkey carts, handcarts, bicycles and wheelchairs</Text>

          {/* Documents */}
          <Text style={styles.subSectionTitle}>These rules and regulations can be found in the following documents:</Text>
          <Text style={styles.bulletPointBold}>• The Traffic Act</Text>
          <Text style={styles.bulletPointBold}>• The Highway Code</Text>

          {/* Traffic Act */}
          <Text style={styles.sectionTitle}>THE TRAFFIC ACT</Text>
          <View style={styles.textContainer}>
            <Text style={styles.normalText}>
              The Traffic Act sets out the laws that govern the use of roads and the expected conduct 
              of road users. It also includes some of the penalties and fines for road users who do 
              not abide by these laws.
            </Text>
          </View>

          {/* Highway Code */}
          <Text style={styles.sectionTitle}>THE HIGHWAY CODE</Text>
          <View style={styles.textContainer}>
            <Text style={styles.normalText}>
              The Highway Code is a set of information in a book checked and passed by the parliament 
              to advise, guide, and provide mandatory rules for all road users in Kenya. It provides 
              guidelines for animals, pedestrians, cyclists, and motorcyclists. The purpose of the 
              Highway Code is to promote safety, responsible behavior, and courtesy at all times. 
              It is your responsibility as a road user to read the Traffic Act and Highway Code and 
              learn the essential rules for safe driving or riding and the general rules of behavior 
              in traffic regarding safety, courtesy, and responsibility. Below are some of the traffic 
              regulations that can also be found in the Traffic Act.
            </Text>
          </View>

          {/* Vehicles with Right of Way */}
          <Text style={styles.subSectionTitle}>VEHICLES WHICH HAVE RIGHT OF WAY</Text>
          <View style={styles.textContainer}>
            <Text style={styles.bulletPoint}>• Police cars when siren is on</Text>
            <Text style={styles.bulletPoint}>• Emergency vehicles such as fire engines and ambulances sounding the siren or with flashing lights</Text>
            <Text style={styles.bulletPoint}>• The presidential motorcade, When asked to do so by a police officer or traffic marshal</Text>
          </View>

          {/* Traffic Signs */}
          <Text style={styles.sectionTitle}>TRAFFIC SIGNS</Text>
          <View style={styles.textContainer}>
            <Text style={styles.normalText}>
              Traffic signs and signals are used to communicate on the road.
            </Text>
            <Text style={styles.bulletPoint}>- There are two types of traffic signals:</Text>
            <Text style={styles.bulletPoint}>- hand signals and light signals.</Text>
            <Text style={styles.normalText}>
              Traffic signs are used to guide, provide information, and warn all road users.
              Most signs fall within three broad categories although there are exceptions:
            </Text>
            <Text style={styles.bulletPointBold}>- Triangle: Warning</Text>
            <Text style={styles.bulletPointBold}>- Circle: Giving an order</Text>
            <Text style={styles.bulletPointBold}>- Rectangle: Informing</Text>
          </View>

          {/* Classes of Traffic Signs */}
          <Text style={styles.sectionTitle}>CLASSES OF TRAFFIC SIGNS</Text>
          <Text style={styles.normalText}>They are divided into three Categories</Text>
          <Text style={styles.highlightedText}>Class A, B, and C.</Text>
          
          <Text style={styles.normalText}>
            Class A signs are predominantly red and blue in color, and are usually circular in shape.
            These signs are designed to give orders and prohibit certain actions.
            They are organized into groups and subgroups, each with a specific meaning.
            The group name categorizes the signs broadly, making it easy for people to understand their general purpose.
            Within each group, the subgroup names specify the exact meaning of the signs, ensuring consistency and clarity in communication.
          </Text>

          {/* Class A Signs Formula */}
          <Text style={styles.subSectionTitle}>The formula for determining the group names of Class A signs is as follows:</Text>
          <Text style={styles.bulletPointBold}>.M-Mandatory</Text>
          <Text style={styles.bulletPointBold}>.R-Regulatory</Text>
          <Text style={styles.bulletPointBold}>.S-Signs to be observed.</Text>
          <Text style={styles.highlightedText}>(MRS.)</Text>

          <Text style={styles.subSectionTitle}>The subgroup names also have a formula, yes!!</Text>
          <Text style={styles.bulletPointBold}>.Ma-Major signs</Text>
          <Text style={styles.bulletPointBold}>.Co-Compulsory signs</Text>
          <Text style={styles.bulletPointBold}>.Pro-Prohibitory signs</Text>
          <Text style={styles.highlightedText}>(MaCoPro.)</Text>

          {/* Class A and B Traffic Signs Images */}
          <Text style={styles.subSectionTitle}>CLASS A and B TRAFFIC SIGNS</Text>

          {/* Class B Signs */}
          <Text style={styles.sectionTitle}>CLASS B SIGNS</Text>
          <Text style={styles.normalText}>
            Class B signs have two group names: Hazard Informative Signs and Cautionary Signs.
            These signs are crucial as they inform us about potential dangers ahead.
            They are red in color, triangular in shape, with the apex facing up.
          </Text>

          {/* Class C Signs */}
          <Text style={styles.subSectionTitle}>Class C signs</Text>
          <Text style={styles.normalText}>
            Class C signs are predominantly blue in color, and most of them are rectangular in shape.
            These signs provide information about what is happening around the area. For example, 
            they can indicate the presence of a filling station nearby or a pedestrian crossing at a specific spot.
            It is important to observe these signs because they help drivers when navigating in unfamiliar places.
          </Text>

          {/* Class B and C Formula */}
          <Text style={styles.subSectionTitle}>The formula for identifying Class B and Class C signs is:</Text>
          <Text style={styles.bulletPointBold}>.Will-Warning</Text>
          <Text style={styles.bulletPointBold}>.Caution-Cautionary</Text>
          <Text style={styles.bulletPointBold}>.Henry-Hazard informative</Text>
          <Text style={styles.bulletPointBold}>.For-Facility</Text>
          <Text style={styles.bulletPointBold}>.Ignorance-Informatory signs</Text>
          <Text style={styles.highlightedText}>In full: Will caution Henry for Ignorance.</Text>

          {/* Additional Images */}
          <TouchableOpacity onPress={handleImageTouch}>
            {/* Images would go here */}
          </TouchableOpacity>

          <Text style={styles.subSectionTitle}>This formula handles Class B signs, which are Cautionary or Hazard Informative signs, while those in Class C fall under Facility and Informatory signs.</Text>

          {/* Model Town Board */}
          <Text style={styles.sectionTitle}>MODEL TOWN BOARD</Text>
          <Text style={styles.normalText}>
            Please listen for this audio it is Model Town board lesson clip it will make you understand
            more about model town board.....Parts and the featured things
            we have on a model town board.
          </Text>

          {/* Audio Controls */}
          <View style={styles.audioControls}>
            <TouchableOpacity style={styles.controlButton} onPress={playAudio}>
              <Text style={styles.controlButtonText}>Play</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.controlButton} onPress={pauseAudio}>
              <Text style={styles.controlButtonText}>Pause</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.controlButton} onPress={stopAudio}>
              <Text style={styles.controlButtonText}>Stop</Text>
            </TouchableOpacity>
          </View>

        

          {/* Rules of Model Town Board */}
          <Text style={styles.sectionTitle}>RULES OF MODEL TOWN BOARD</Text>
          <Text style={styles.bulletPoint}>• Use the shortest and most correct route without using the parking</Text>
          <Text style={styles.bulletPoint}>• Use the longest and most correct route without using the parking</Text>
          <Text style={styles.bulletPoint}>• Only use the parking zone as a route as a last option (if there is no other route)</Text>

          {/* Traffic Roads */}
          <Text style={styles.sectionTitle}>TRAFFIC ROADS</Text>
          <Text style={styles.normalText}>
            The traffic roads are divided into two categories which are one way traffic road and two way traffic road.
          </Text>

          {/* One Way Traffic Road */}
          <Text style={styles.subSectionTitle}>1. One Way Traffic Road</Text>
          <Text style={styles.bulletPoint}>• This is a road where all traffic vehicles move in one direction. A road with white continuous or broken lines dividing the lanes into equal parts</Text>
          <Text style={styles.bulletPoint}>• A white continuous line means no changing lanes or overtaking</Text>
          <Text style={styles.bulletPoint}>• A white dotted or broken lines means you can overtake or change lanes if the road is clear/safe</Text>
          <Text style={styles.bulletPoint}>• The central reserve separates one-way traffic road</Text>
          <Text style={styles.bulletPoint}>• In between the central reserve, there is an exit from the main road or U-turn</Text>

          {/* Two Way Traffic Road */}
          <Text style={styles.subSectionTitle}>2. Two Way Traffic Road/Single Carriageway</Text>
          <Text style={styles.bulletPoint}>• This is a road where vehicles move in opposite direction and it is divided with yellow line</Text>
          <Text style={styles.bulletPoint}>• Yellow continuous line means you stick to your side or no overtaking</Text>
          <Text style={styles.bulletPoint}>• Yellow broken line means you can overtake if the road is clear. On a single carriageway, all drivers need to obey the rules of roads in Kenya (keeping left)</Text>
          <Text style={styles.bulletPoint}>• There is a safe and marked area on the road known as a pedestrian crossing where the driver needs to slow down and stop so as to enable pedestrians to cross from one side of the road to another</Text>

          {/* Roundabout */}
          <Text style={styles.sectionTitle}>ROUND ABOUT</Text>
          <Text style={styles.normalText}>
            This is a meeting point of traffic where more than two roads meet at a point
          </Text>

          <Text style={styles.subSectionTitle}>Rules of the roundabout:</Text>
          <Text style={styles.bulletPoint}>i. No stopping</Text>
          <Text style={styles.bulletPoint}>ii. No changing lanes</Text>
          <Text style={styles.bulletPoint}>iii. No waiting</Text>
          <Text style={styles.bulletPoint}>iv. No overtaking</Text>

          <Text style={styles.subSectionTitle}>Functions of the round about:</Text>
          <Text style={styles.normalText}>
            Is to facilitate the free flow of traffic to the different directions without causing obstructions.
          </Text>

          <Text style={styles.subSectionTitle}>Common mistakes made when approaching the roundabout:</Text>
          <Text style={styles.bulletPoint}>i. Approaching the roundabout in wrong lane.</Text>
          <Text style={styles.bulletPoint}>ii. Leaving/exiting the roundabout in the wrong lane.</Text>
          <Text style={styles.bulletPoint}>iii. Changing lanes on the roundabout.</Text>
          <Text style={styles.bulletPoint}>iv. Observing the traffic from wrong direction</Text>

          {/* Four-lane road directions */}
          <Text style={styles.subSectionTitle}>Directions on a four-lane road when approaching a roundabout</Text>
          <Text style={styles.highlightedText}>The system is (2, 1, 2, 4)</Text>

          <Text style={styles.bulletPointBold}>Lane 1 has two options</Text>
          <Text style={styles.bulletPoint}>• Stay on lane 1, Go straight, 0°</Text>
          <Text style={styles.bulletPoint}>• Turn left at 90°</Text>

          <Text style={styles.bulletPointBold}>Lane 2 has one option</Text>
          <Text style={styles.bulletPoint}>• Go straight only, 0°</Text>

          <Text style={styles.bulletPointBold}>Lane 3 has two options</Text>
          <Text style={styles.bulletPoint}>• Stay on lane 3, go straight</Text>
          <Text style={styles.bulletPoint}>• Turn right at 90°</Text>

          <Text style={styles.bulletPointBold}>Lane 4 has four options</Text>
          <Text style={styles.bulletPoint}>• Turn right at 90°</Text>
          <Text style={styles.bulletPoint}>• Come back at 180°</Text>
          <Text style={styles.bulletPoint}>• Turn left 270°</Text>
          <Text style={styles.bulletPoint}>• Go straight 360° after going round the roundabout clockwise direction</Text>

          {/* Three-lane road directions */}
          <Text style={styles.subSectionTitle}>Directions on a three-lane road when approaching the roundabout</Text>
          <Text style={styles.highlightedText}>The system is (2, 1, 5)</Text>

          <Text style={styles.bulletPointBold}>Lane 1 has two options</Text>
          <Text style={styles.bulletPoint}>• Go straight 0°</Text>
          <Text style={styles.bulletPoint}>• Turn left at 90°</Text>

          <Text style={styles.bulletPointBold}>Lane 2 has one option</Text>
          <Text style={styles.bulletPoint}>• Go straight only 0°</Text>

          <Text style={styles.bulletPointBold}>Lane 3 has five options</Text>
          <Text style={styles.bulletPoint}>• Go straight 0°</Text>
          <Text style={styles.bulletPoint}>• Turn right to the 3 lane</Text>
          <Text style={styles.bulletPoint}>• Turn right, stay on lane 3, enter on lane 4 at 90°</Text>
          <Text style={styles.bulletPoint}>• Come back on lane 3, and enter 3 at 180°</Text>
          <Text style={styles.bulletPoint}>• Turn left on lane 3, make 270° and then exit with lane 4 on the right side.</Text>

          {/* Parking */}
          <Text style={styles.sectionTitle}>PARKING</Text>
          <Text style={styles.normalText}>
            The model town board has two types of parking:
          </Text>
          <Text style={styles.bulletPoint}>i. Angle/ample/controlled parking zone</Text>
          <Text style={styles.bulletPoint}>ii. Flush/parallel/uncontrolled parking zone.</Text>

          <Text style={styles.subSectionTitle}>Angle Parking:</Text>
          <Text style={styles.normalText}>
            In angle parking, vehicles are designated to flow in one direction. The parking area has a designated entrance and exit from both sides.
            These are the rules for angle parking:
          </Text>
          <Text style={styles.bulletPoint}>i. Leave the parking by reverse.</Text>
          <Text style={styles.bulletPoint}>ii. Parking is meant for only small cars (Saloon).</Text>
          <Text style={styles.bulletPoint}>iii. Park from the farthest (far end).</Text>
          <Text style={styles.bulletPoint}>iv. Park by forwarding (direct).</Text>

          <Text style={styles.subSectionTitle}>Flush parking:</Text>
          <Text style={styles.normalText}>
            This kind of parking is found on the left side of road in the direction of traffic. It has no security thus it is an uncontrolled parking zone. The rules for flush parking are:
          </Text>
          <Text style={styles.bulletPoint}>i. All types of vehicles except tractors and trailers can park here</Text>
          <Text style={styles.bulletPoint}>ii. Park from the farthest end.</Text>
          <Text style={styles.bulletPoint}>iii. Park by reverse.</Text>
          <Text style={styles.bulletPoint}>iv. Leave by forward.</Text>

          {/* General Knowledge */}
          <Text style={styles.sectionTitle}>GENERAL KNOWLEDGE</Text>

          <Text style={styles.subSectionTitle}>Six places the law doesn't allow you to stop:</Text>
          <Text style={styles.bulletPoint}>- At a corner</Text>
          <Text style={styles.bulletPoint}>- At the crest of a hill</Text>
          <Text style={styles.bulletPoint}>- Near or at a junction</Text>
          <Text style={styles.bulletPoint}>- On a pedestrian crossing</Text>
          <Text style={styles.bulletPoint}>- In the center of the road</Text>
          <Text style={styles.bulletPoint}>- Where there is a No Stopping or No Parking sign</Text>

          <Text style={styles.subSectionTitle}>The speed limit for a lorry on a highway is</Text>
          <Text style={styles.bulletPoint}>- 80 km/h</Text>

          <Text style={styles.subSectionTitle}>The speed limit for a saloon car on a highway is</Text>
          <Text style={styles.bulletPoint}>- 110 km/h</Text>

          <Text style={styles.subSectionTitle}>The speed limit for a trailer on a highway</Text>
          <Text style={styles.bulletPoint}>- 65 km/h</Text>

          <Text style={styles.subSectionTitle}>The speed limit for a pickup on a highway is</Text>
          <Text style={styles.bulletPoint}>- 80 km/h</Text>

          <Text style={styles.subSectionTitle}>Causes of road accidents in Kenya:</Text>
          <Text style={styles.bulletPoint}>- Over speeding</Text>
          <Text style={styles.bulletPoint}>- Overloading</Text>
          <Text style={styles.bulletPoint}>- Careless driving</Text>
          <Text style={styles.bulletPoint}>- Poor road conditions</Text>

          <Text style={styles.subSectionTitle}>The Vehicle lights are turned on in the evening at</Text>
          <Text style={styles.bulletPoint}>- From 6:45 PM to 6:30 AM, depending on the weather</Text>

          <Text style={styles.subSectionTitle}>Caravan</Text>
          <Text style={styles.bulletPoint}>- It is a mobile vehicle without an engine, pulled by an engine-powered vehicle, providing accommodation</Text>

          <Text style={styles.subSectionTitle}>The time vehicle lights should be turned on during the day are:</Text>
          <Text style={styles.bulletPoint}>- When driving in dusty areas</Text>
          <Text style={styles.bulletPoint}>- When it is foggy</Text>
          <Text style={styles.bulletPoint}>- When it is heavily raining</Text>

          <Text style={styles.subSectionTitle}>Lifesaver</Text>
          <Text style={styles.bulletPoint}>- It is special portable warning sign placed 50 meters in front of or behind a vehicle in case of a breakdown</Text>

          <Text style={styles.subSectionTitle}>Pedestrian crossing</Text>
          <Text style={styles.bulletPoint}>- It is designated safe place for pedestrians to cross the road</Text>

          <Text style={styles.subSectionTitle}>Places where the law doesn't allow you to overtake at:</Text>
          <Text style={styles.bulletPoint}>- At a corner</Text>
          <Text style={styles.bulletPoint}>- On a bridge</Text>
          <Text style={styles.bulletPoint}>- On a pedestrian crossing</Text>
          <Text style={styles.bulletPoint}>- Where overtaking is prohibited by law</Text>
          <Text style={styles.bulletPoint}>- On a roundabout</Text>

          <Text style={styles.subSectionTitle}>How many lights does a saloon car have?</Text>
          <Text style={styles.bulletPoint}>- 7 lights</Text>

          <Text style={styles.subSectionTitle}>Lane</Text>
          <Text style={styles.bulletPoint}>- It is a path followed by traffic on a road</Text>

          <Text style={styles.subSectionTitle}>The meaning of yellow line down the road on a two way traffic</Text>
          <Text style={styles.bulletPoint}>- It divides two-way traffic into separate lanes</Text>

          <Text style={styles.subSectionTitle}>The difference between a hotel and motel</Text>
          <Text style={styles.bulletPoint}>- A hotel is typically located within a town, while a motel is usually found outside of town.</Text>

          <Text style={styles.subSectionTitle}>Chevron</Text>
          <Text style={styles.bulletPoint}>- It is reflective plates fixed behind commercial vehicles to indicate the size of the vehicle</Text>

          <Text style={styles.subSectionTitle}>Hazard demarcation sign</Text>
          <Text style={styles.bulletPoint}>- It is reflective plates fixed at the edges of bridges to indicate the size of the bridge</Text>

          <Text style={styles.subSectionTitle}>The difference between a lifesaver and hazard demarcation sign</Text>
          <Text style={styles.bulletPoint}>- A lifesaver is a portable sign with four stands, placed at the center of the road during breakdowns.</Text>
          <Text style={styles.bulletPoint}>- Hazard demarcation signs are fixed at the side of the road or bridges and are not portable.</Text>
          <Text style={styles.bulletPoint}>- Life saver speaks truth</Text>
          <Text style={styles.bulletPoint}>- Hazard lies</Text>

          <Text style={styles.subSectionTitle}>A hotel.</Text>
          <Text style={styles.bulletPoint}>- It is a place where you can get all types of food, hard and soft drinks, and accommodation</Text>

          <Text style={styles.subSectionTitle}>The traffic light sequence</Text>
          <Text style={styles.bulletPoint}>- Red, Red and Amber, Green, Amber, back to Red</Text>

          {/* Basic Mechanical Classes */}
          <Text style={styles.sectionTitle}>BASIC MECHANICAL CLASSES</Text>

          <Text style={styles.subSectionTitle}>Introduction to Basic Motor Vehicle Mechanics</Text>
          <Text style={styles.normalText}>
            Welcome to the basics of motor vehicle mechanics! This course is designed to introduce you to the fundamental concepts and components that make up the mechanics of motor vehicles. Whether you're a beginner eager to learn about how cars work or an aspiring automotive technician, this course will provide you with a strong foundation in the essential aspects of vehicle mechanics.
          </Text>

          <Text style={styles.subSectionTitle}>What is Motor Vehicle Mechanics?</Text>
          <Text style={styles.normalText}>
            Motor vehicle mechanics involves the study and understanding of the systems and components that enable a vehicle to operate efficiently and safely. It covers everything from the engine and transmission to the brakes and suspension. By understanding these basic elements, you'll gain insights into how vehicles are designed, maintained, and repaired.
          </Text>

          <Text style={styles.subSectionTitle}>Why Learn Basic Motor Vehicle Mechanics?</Text>
          <Text style={styles.normalText}>
            Understanding motor vehicle mechanics is crucial not just for those pursuing a career in the automotive industry but also for everyday vehicle owners. With basic knowledge, you can perform routine maintenance, identify potential issues early, and make informed decisions about vehicle care and repairs. For those entering the automotive field, this knowledge is the stepping stone to more advanced studies and hands-on experience.
          </Text>

          <Text style={styles.subSectionTitle}>Course Overview</Text>
          <Text style={styles.normalText}>
            This course will cover the key components and systems found in most motor vehicles. We'll explore the basic functions of each part, how they interact with one another, and the importance of regular maintenance to ensure vehicle longevity and safety.
          </Text>

          <Text style={styles.subSectionTitle}>Key Topics Covered</Text>

          <Text style={styles.bulletPointBold}>1. The Engine:</Text>
          <Text style={styles.bulletPoint}>. Learn about the internal combustion engine, the heart of the vehicle.</Text>
          <Text style={styles.bulletPoint}>. Understand the basic operation of four-stroke engines, including intake, compression, power, and exhaust strokes.</Text>
          <Text style={styles.bulletPoint}>. Explore the role of engine components such as pistons, cylinders, and the crankshaft.</Text>

          <Text style={styles.bulletPointBold}>2. Transmission Systems:</Text>
          <Text style={styles.bulletPoint}>. Discover how power is transferred from the engine to the wheels.</Text>
          <Text style={styles.bulletPoint}>. Study the differences between manual and automatic transmissions and their respective components.</Text>

          <Text style={styles.bulletPointBold}>3. Braking Systems:</Text>
          <Text style={styles.bulletPoint}>. Gain insights into how vehicles slow down and stop safely.</Text>
          <Text style={styles.bulletPoint}>. Understand the working of disc and drum brakes, as well as the role of the Automatic Breaking System (ABS).</Text>

          <Text style={styles.bulletPointBold}>4. Suspension and Steering:</Text>
          <Text style={styles.bulletPoint}>. Explore how the suspension system contributes to a smooth ride and vehicle stability.</Text>
          <Text style={styles.bulletPoint}>. Learn about different steering mechanisms and how they allow for precise control of the vehicle.</Text>

          <Text style={styles.bulletPointBold}>5. Electrical Systems:</Text>
          <Text style={styles.bulletPoint}>. Understand the basic electrical components in a vehicle, including the battery, alternator, and starter motor.</Text>
          <Text style={styles.bulletPoint}>. Learn how these components work together to power the vehicle's electrical systems, from headlights to the ignition system.</Text>

          <Text style={styles.bulletPointBold}>6. Cooling and Lubrication Systems:</Text>
          <Text style={styles.bulletPoint}>. Discover how the engine is kept cool and well-lubricated to prevent overheating and wear.</Text>
          <Text style={styles.bulletPoint}>. Study the components involved, such as radiators, coolant, oil, and filters.</Text>

          <Text style={styles.bulletPointBold}>7. Tires and Wheels:</Text>
          <Text style={styles.bulletPoint}>. Learn about the importance of tires and wheels in vehicle safety and performance.</Text>
          <Text style={styles.bulletPoint}>. Understand tire maintenance, alignment, and the impact of tire wear on vehicle handling.</Text>

          <Text style={styles.subSectionTitle}>Learning Approach</Text>
          <Text style={styles.normalText}>
            This course will blend theoretical knowledge with practical examples, allowing you to see how the concepts apply to real-world scenarios. You'll gain a clear understanding of each system's role in vehicle operation and how to perform basic checks and maintenance tasks.
          </Text>

          <Text style={styles.subSectionTitle}>Who Should Take This Course?</Text>
          <Text style={styles.normalText}>
            This course is ideal for beginners who are new to automotive mechanics or anyone looking to gain a foundational understanding of motor vehicle systems. It's also a great starting point for those considering a career in the automotive industry.
          </Text>

          {/* Car Sensors */}
          <Text style={styles.sectionTitle}>CAR SENSORS AND THEIR IMPACT ON FUEL EFFICIENCY (5)</Text>
          <Text style={styles.normalText}>
            In modern vehicles, a network of sensors works in unison to monitor and regulate the engine's performance, ensuring that it runs efficiently and smoothly. Among these sensors, several are particularly crucial in maintaining optimal fuel efficiency. By continuously gathering data on key parameters such as air intake, fuel pressure, and exhaust composition, these sensors provide real-time information to the engine control unit (ECU). The ECU then uses this data to fine-tune the air-fuel mixture, ignition timing, and other essential functions, ensuring that the engine operates within its most efficient parameters.
          </Text>
          <Text style={styles.normalText}>
            When these sensors function correctly, they help to maximize fuel efficiency, minimize emissions, and extend the lifespan of the engine. However, if any of these sensors fail or deliver inaccurate readings, the consequences can be significant. A malfunctioning sensor can disrupt the delicate balance of the air-fuel mixture, leading to inefficient combustion, increased fuel consumption, and potentially damaging the engine over time. Understanding the role of these sensors and their proper maintenance is essential for optimal vehicle performance.
          </Text>

          <Text style={styles.subSectionTitle}>THE TYPES OF SENSORS ARE</Text>

          <Text style={styles.bulletPointBold}>1. OXYGEN SENSOR (O2 SENSOR):</Text>
          <Text style={styles.bulletPoint}>. The oxygen sensor plays a crucial role in monitoring the level of unburned oxygen in the exhaust gases. It provides real-time data to the vehicle's engine control unit (ECU), helping to regulate the air-fuel mixture. If the oxygen sensor malfunctions, it can cause the ECU to incorrectly adjust the mixture, resulting in either a rich or lean condition. Both of these scenarios are detrimental to fuel efficiency; a rich mixture burns more fuel than necessary, while a lean mixture can lead to engine misfires and reduced power output, both of which increase fuel consumption.</Text>

          <Text style={styles.bulletPointBold}>2. MASS AIRFLOW SENSOR (MAF SENSOR):</Text>
          <Text style={styles.bulletPoint}>. The mass airflow sensor is responsible for measuring the volume of air entering the engine. This data is critical for determining the correct amount of fuel to inject into the combustion chambers. When the MAF sensor is faulty, it can send incorrect information to the ECU, leading to an improper air-fuel ratio. This miscalculation can cause incomplete combustion, which not only reduces engine performance but also decreases fuel efficiency, as more fuel is used to achieve the desired power output.</Text>

          <Text style={styles.bulletPointBold}>3. THROTTLE POSITION SENSOR (TPS):</Text>
          <Text style={styles.bulletPoint}>. The throttle position sensor tracks the position of the throttle valve, which controls the amount of air entering the engine. The TPS sends signals to the ECU to help it determine the appropriate air-fuel mixture for different driving conditions. A malfunctioning TPS can provide inaccurate data, leading to improper fuel delivery. This can cause the engine to operate inefficiently, as the air-fuel mixture may not be optimized for the current driving demands, ultimately resulting in lower fuel economy.</Text>

          <Text style={styles.bulletPointBold}>4. FUEL PRESSURE SENSORS:</Text>
          <Text style={styles.bulletPoint}>. The fuel pressure sensor monitors the pressure within the fuel system, ensuring that it remains within the optimal range for efficient combustion. If the sensor provides an incorrect reading, it can cause the ECU to adjust the fuel delivery inappropriately. Too much or too little fuel can disrupt the combustion process, leading to inefficient engine operation and increased fuel consumption. In extreme cases, incorrect fuel pressure can also cause engine damage, further impacting overall vehicle performance and fuel efficiency.</Text>

          <Text style={styles.bulletPointBold}>5. ENGINE COOLANT TEMPERATURE SENSOR:</Text>
          <Text style={styles.bulletPoint}>. The engine coolant temperature sensor is essential for monitoring the temperature of the engine's coolant. This information is used by the ECU to adjust the air-fuel mixture, ignition timing, and other critical engine parameters.</Text>

          {/* NTSA Driving Test Questions and Answers */}
          <Text style={styles.sectionTitle}>NTSA MOST ASKED GENERAL QUESTIONS AND ANSWERS</Text>

          <Text style={styles.subSectionTitle}>Vehicle Lights</Text>
          <Text style={styles.normalText}>
            These are lights which are switched on when it is getting dark. They are also switched on for a short distance viewing of oncoming vehicles.
          </Text>

          <Text style={styles.subSectionTitle}>What are parking lights?</Text>
          <Text style={styles.normalText}>
            They are lights that are switched on at 6:45 AM or when it is raining or dusty.
          </Text>

          <Text style={styles.subSectionTitle}>What are full lights?</Text>
          <Text style={styles.normalText}>
            These are lights used on highways to enable the driver to see further.
          </Text>

          <Text style={styles.subSectionTitle}>What are hazard lights?</Text>
          <Text style={styles.normalText}>
            These are vehicle lights that flash at the front and back of the car. They are switched on when there is a hazard or danger.
          </Text>

          <Text style={styles.subSectionTitle}>What are Indicator lights?</Text>
          <Text style={styles.normalText}>
            These are lights that are used to provide signals to other users when changing lanes and when changing directions.
          </Text>

          <Text style={styles.subSectionTitle}>What are brake lights?</Text>
          <Text style={styles.normalText}>
            These are lights that indicate the driver is applying brakes.
          </Text>

          <Text style={styles.subSectionTitle}>When can you put on the lights during day time?</Text>
          <Text style={styles.bulletPoint}>- When its foggy</Text>
          <Text style={styles.bulletPoint}>- During heavy rainfall</Text>
          <Text style={styles.bulletPoint}>- When its misty</Text>
          <Text style={styles.bulletPoint}>- During emergency</Text>

          <Text style={styles.subSectionTitle}>What is a vehicle?</Text>
          <Text style={styles.normalText}>It is an automobile power driven machine</Text>

          <Text style={styles.subSectionTitle}>What is a lane?</Text>
          <Text style={styles.normalText}>It is a path to be followed by the vehicle</Text>

          <Text style={styles.subSectionTitle}>Who is a pedestrian?</Text>
          <Text style={styles.normalText}>A person walking on foot along a road</Text>

          <Text style={styles.subSectionTitle}>What is the rule of the road in Kenya?</Text>
          <Text style={styles.normalText}>Keep left</Text>

          <Text style={styles.subSectionTitle}>Which side do you overtake from in Kenya?</Text>
          <Text style={styles.normalText}>From the right side</Text>

          <Text style={styles.subSectionTitle}>Name three documents which must be valid before you are allowed to drive?</Text>
          <Text style={styles.bulletPoint}>- Valid driving license</Text>
          <Text style={styles.bulletPoint}>- Valid insurance certificate</Text>
          <Text style={styles.bulletPoint}>- Valid vehicle inspection certificate</Text>

          <Text style={styles.subSectionTitle}>Which vehicle have right of way?</Text>
          <Text style={styles.bulletPoint}>- Ambulance with siren</Text>
          <Text style={styles.bulletPoint}>- Fire engine with a siren</Text>
          <Text style={styles.bulletPoint}>- Presidential escort with siren</Text>
          <Text style={styles.bulletPoint}>- Police car with a siren</Text>

          <Text style={styles.subSectionTitle}>What is the maximum driving speed limit in town?</Text>
          <Text style={styles.normalText}>It is 50Km/h</Text>

          <Text style={styles.subSectionTitle}>What is the maximum driving speed limit on highway?</Text>
          <Text style={styles.bulletPoint}>- For Pickups/lorries is 80Km/h</Text>
          <Text style={styles.bulletPoint}>- For Cars it is 110Km/h</Text>
          <Text style={styles.bulletPoint}>- For Trailers it is 65Km/h</Text>

          <Text style={styles.subSectionTitle}>When are you not allowed to drive despite having the three valid required documents?</Text>
          <Text style={styles.bulletPoint}>- When you are sick</Text>
          <Text style={styles.bulletPoint}>- Drunk</Text>
          <Text style={styles.bulletPoint}>- Under influence of drugs or fatigue</Text>

          <Text style={styles.subSectionTitle}>What is the Highway Code?</Text>
          <Text style={styles.normalText}>
            Highway Code is a booklet checked and passed by the parliament for rules of road users.
          </Text>

          <Text style={styles.subSectionTitle}>What do you look for when driving past stationery vehicle?</Text>
          <Text style={styles.bulletPoint}>- Opening of doors</Text>
          <Text style={styles.bulletPoint}>- Pedestrian crossing</Text>

          <Text style={styles.subSectionTitle}>Name three causes of accidents in Kenya?</Text>
          <Text style={styles.bulletPoint}>- Over-speeding</Text>
          <Text style={styles.bulletPoint}>- Overloading</Text>
          <Text style={styles.bulletPoint}>- Carelessness</Text>

          <Text style={styles.subSectionTitle}>How many wheels does a saloon car have?</Text>
          <Text style={styles.normalText}>Five (four moving wheels and one spare)</Text>

          <Text style={styles.subSectionTitle}>How many eyes does a driver have?</Text>
          <Text style={styles.normalText}>Three (two natural and one artificial)</Text>

          <Text style={styles.subSectionTitle}>When there is a white continuous line down a one way traffic road what does it mean?</Text>
          <Text style={styles.normalText}>It means no changing lane</Text>

          <Text style={styles.subSectionTitle}>Within what period should an accident be reported at a police station?</Text>
          <Text style={styles.normalText}>As soon as possible but within 24hours</Text>

          <Text style={styles.subSectionTitle}>Name four places you cannot stop?</Text>
          <Text style={styles.bulletPoint}>- On round about</Text>
          <Text style={styles.bulletPoint}>- At the junction</Text>
          <Text style={styles.bulletPoint}>- At the center of the road</Text>
          <Text style={styles.bulletPoint}>- Where there is no stopping sign</Text>

          <Text style={styles.subSectionTitle}>Where should you not overtake?</Text>
          <Text style={styles.bulletPoint}>- At the junction</Text>
          <Text style={styles.bulletPoint}>- Where there is no overtaking sign</Text>
          <Text style={styles.bulletPoint}>- On the round about</Text>

          <Text style={styles.subSectionTitle}>Where does the law require you to stop?</Text>
          <Text style={styles.bulletPoint}>- At the stop sign</Text>
          <Text style={styles.bulletPoint}>- When ordered by the police</Text>
          <Text style={styles.bulletPoint}>- When the traffic lights changes to red</Text>

          <Text style={styles.subSectionTitle}>What distance should you keep between two moving vehicles in town?</Text>
          <Text style={styles.normalText}>70 meters</Text>

          <Text style={styles.subSectionTitle}>Write down four don'ts of holding a steering wheel?</Text>
          <Text style={styles.bulletPoint}>- Don't crisscross hands</Text>
          <Text style={styles.bulletPoint}>- Don't hold with only one hand</Text>
          <Text style={styles.bulletPoint}>- Don't grip the steering wheel very firmly</Text>
          <Text style={styles.bulletPoint}>- Don't hold with the elbow</Text>

          <Text style={styles.subSectionTitle}>What must you not do when being overtaken?</Text>
          <Text style={styles.normalText}>You should not accelerate</Text>

          <Text style={styles.subSectionTitle}>When should you not hoot?</Text>
          <Text style={styles.bulletPoint}>- Near hospital</Text>
          <Text style={styles.bulletPoint}>- Near school</Text>
          <Text style={styles.bulletPoint}>- Where there is NO hooting sign</Text>

          <Text style={styles.subSectionTitle}>What time do you switch on light in the evening?</Text>
          <Text style={styles.normalText}>
            6:30 PM for parking lights, 6:45 PM for headlights in the evening until 6:30 AM in the morning, depending on the weather.
          </Text>

          <Text style={styles.subSectionTitle}>When you are not allowed to park?</Text>
          <Text style={styles.bulletPoint}>- At the corner of the road</Text>
          <Text style={styles.bulletPoint}>- Where there is no parking sign</Text>
          <Text style={styles.bulletPoint}>- At the junction</Text>
          <Text style={styles.bulletPoint}>- At the bus stop</Text>

          <Text style={styles.subSectionTitle}>What is a caravan?</Text>
          <Text style={styles.normalText}>
            It is a mobile vehicle without an engine, pulled by a motor vehicle, used for accommodation.
          </Text>

          <Text style={styles.subSectionTitle}>What should you do when approaching uncontrolled railway crossing at?</Text>
          <Text style={styles.bulletPoint}>- Daytime - stop, look left and right, listen if there is no sound, then proceed</Text>
          <Text style={styles.bulletPoint}>- Night - stop, dim lights, listen if there is no sound, then proceed</Text>

          <Text style={styles.subSectionTitle}>Describe your approach at a pedestrian crossing?</Text>
          <Text style={styles.normalText}>
            Be alert and maintain a speed at which you can control and stop the vehicle in case someone steps onto the crossing
          </Text>

          <Text style={styles.subSectionTitle}>How do you hold the steering wheel clockwise?</Text>
          <Text style={styles.normalText}>10 to 2 position and quarter to 3 position</Text>

          <Text style={styles.subSectionTitle}>What do you do if, as crossing by the traffic lights is green then they suddenly change to amber?</Text>
          <Text style={styles.normalText}>You should proceed if you have already crossed the stop line</Text>

          <Text style={styles.subSectionTitle}>What does the green arrow filter on the traffic lights mean?</Text>
          <Text style={styles.normalText}>
            You may proceed in the direction shown by the arrow if it is safe to do so
          </Text>

        </ScrollView>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradientContainer: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingTop: 70, // Added padding to account for the back button
  },
  // ✅ BACK BUTTON STYLES - SAME AS COURSES COMPONENT
  backButton: {
    padding: 16,
    borderRadius: 10,
    margin: 16,
    alignSelf: 'center',
    minWidth: 200,
    width: 'auto',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    position: 'absolute',
    top: 10,
    zIndex: 1000,
  },
  buttonText: {
    color: 'white',
    textAlign: 'center',
    fontSize: 17,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  subSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ff0000',
    marginTop: 15,
    marginBottom: 8,
    textAlign: 'center',
  },
  textContainer: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#f7115dff',
  },
  normalText: {
    fontSize: 17,
    lineHeight: 20,
    fontWeight: "400",
    color: '#83827fff',
    textAlign: 'justify',
    marginBottom: 10,
  },
  bulletPoint: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "400",
    color: '#7d7f7c',
    marginLeft: 10,
    marginBottom: 5,
  },
  bulletPointBold: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "400",
    color: '#10558dff',
    fontWeight: 'bold',
    marginLeft: 10,
    marginBottom: 5,
  },
  highlightedText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#e74c3c',
    textAlign: 'center',
    marginVertical: 10,
    fontStyle: 'italic',
  },
  image: {
    width: Dimensions.get('window').width - 32,
    height: 200,
    alignSelf: 'center',
    marginVertical: 10,
    borderRadius: 8,
  },
  video: {
    width: Dimensions.get('window').width - 32,
    height: 200,
    alignSelf: 'center',
    marginVertical: 10,
  },
  audioControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 15,
  },
  controlButton: {
    backgroundColor: '#3498db',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5,
    marginHorizontal: 5,
  },
  controlButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});