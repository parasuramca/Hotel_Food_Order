package com.example.hotelfoodorder.config;

import com.example.hotelfoodorder.model.MenuItem;
import com.example.hotelfoodorder.repository.MenuItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.util.Arrays;
import java.util.List;

@Component
public class DatabaseInitializer implements CommandLineRunner {

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Override
    public void run(String... args) throws Exception {
        try {
            // Clear existing menu items to re-seed with updated prices and images
            menuItemRepository.deleteAll();
            
            if (menuItemRepository.count() == 0) {
                List<MenuItem> initialMenu = Arrays.asList(
                    // Appetizers
                    new MenuItem(
                        "Nanjil Valapoo Vadai",
                        "Crispy, spiced fritters made of minced banana flower, chana dal, fennel seeds, and fresh curry leaves.",
                        80.00,
                        "Appetizers",
                        "/images/valapoo_vadai.png",
                        true
                    ),
                    new MenuItem(
                        "Kanyakumari Pazham Bajji",
                        "Crisp golden-fried fritters made of sweet ripe Nendran bananas dipped in a light spiced batter.",
                        60.00,
                        "Appetizers",
                        "/images/spring_rolls.png",
                        true
                    ),
                    new MenuItem(
                        "Chettinad Paneer 65",
                        "Cottage cheese cubes tossed in spicy Chettinad curry leaf batter and deep-fried to perfection.",
                        180.00,
                        "Appetizers",
                        "/images/garlic_shrimp.png",
                        true
                    ),
                    new MenuItem(
                        "Madurai Bun Parotta with Kurma",
                        "Soft, multi-layered flaky bun-shaped parotta served with aromatic spiced vegetable kurma.",
                        120.00,
                        "Appetizers",
                        "/images/classic_burger.png",
                        true
                    ),
                    // Mains
                    new MenuItem(
                        "Nanjil Meen Kuzhambu",
                        "Authentic Kanyakumari fish curry prepared with fresh catch of the day, ground coconut paste, small onions, tamarind, and aromatic spices.",
                        280.00,
                        "Mains",
                        "/images/meen_kuzhambu.png",
                        true
                    ),
                    new MenuItem(
                        "Kanyakumari Varutharacha Chicken",
                        "Juicy chicken pieces simmered in a rich gravy made of slow-roasted grated coconut, dry red chilies, and hand-pound spices.",
                        240.00,
                        "Mains",
                        "/images/truffle_pasta.png",
                        true
                    ),
                    new MenuItem(
                        "Maravalli Kizhangu with Meen Curry",
                        "Boiled tapioca tempered with mustard, coconut, and green chilies, served alongside traditional spicy Nanjil fish curry.",
                        260.00,
                        "Mains",
                        "/images/grilled_salmon.png",
                        true
                    ),
                    new MenuItem(
                        "Thoothukudi Macaroni Biryani",
                        "A unique regional specialty of baked macaroni shell pasta slow-cooked biryani-style with spices and minced mutton.",
                        220.00,
                        "Mains",
                        "/images/truffle_pasta.png",
                        true
                    ),
                    new MenuItem(
                        "Kanyakumari Special Fish Fry",
                        "Fresh local fish slices marinated in ginger-garlic paste, chili, turmeric, fennel powder, and shallow fried in coconut oil.",
                        200.00,
                        "Mains",
                        "/images/meen_kuzhambu.png",
                        true
                    ),
                    // Desserts
                    new MenuItem(
                        "Kanyakumari Muttose",
                        "A traditional soft, sweet crepe made from rice flour, coconut milk, cardamoms, and topped with jaggery syrup.",
                        90.00,
                        "Desserts",
                        "/images/cheesecake.png",
                        true
                    ),
                    new MenuItem(
                        "Ulundhu Kanji",
                        "A healthy and soothing sweet porridge made of whole black gram, raw rice, coconut milk, and sweetened with local palm jaggery.",
                        70.00,
                        "Desserts",
                        "/images/lava_cake.png",
                        true
                    ),
                    new MenuItem(
                        "Elaneer Payasam",
                        "Chilled, creamy dessert made with tender coconut pulp, coconut milk, condensed milk, and cardamoms.",
                        110.00,
                        "Desserts",
                        "/images/cheesecake.png",
                        true
                    ),
                    new MenuItem(
                        "Srivilliputhur Palkova",
                        "Rich, traditional milk sweet made by simmering pure milk and sugar until it thickens into a golden, grainy delight.",
                        80.00,
                        "Desserts",
                        "/images/lava_cake.png",
                        true
                    ),
                    // Beverages
                    new MenuItem(
                        "Sukku Malli Coffee",
                        "Traditional warm beverage brewed with dry ginger, coriander seeds, black pepper, and sweetened with palm jaggery.",
                        40.00,
                        "Beverages",
                        "/images/caramel_macchiato.png",
                        true
                    ),
                    new MenuItem(
                        "Nanjil Tender Coconut Shake",
                        "Creamy, refreshing shake blended with fresh tender coconut meat, coconut water, and a touch of cardamom.",
                        90.00,
                        "Beverages",
                        "/images/mango_mojito.png",
                        true
                    ),
                    new MenuItem(
                        "Madurai Jigarthanda",
                        "Famous cold beverage made with almond gum (pistha), sarsaparilla syrup, reduced milk, and topped with creamy ice cream.",
                        120.00,
                        "Beverages",
                        "/images/caramel_macchiato.png",
                        true
                    )
                );

                menuItemRepository.saveAll(initialMenu);
                System.out.println(">> Database initialized with default menu items!");
            } else {
                System.out.println(">> Database already contains menu items. Skipping initialization.");
            }
        } catch (Exception e) {
            System.err.println(">> WARNING: Could not connect to local MongoDB database at startup. Seeding skipped.");
            System.err.println(">> Error details: " + e.getMessage());
        }
    }
}
