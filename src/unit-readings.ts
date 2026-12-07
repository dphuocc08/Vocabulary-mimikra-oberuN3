import type { ReadingStory } from "./types";

export const UNIT_READINGS: Record<string, ReadingStory> = {
    // =========================================================
    // JLPT N5 — Minna no Nihongo I (Bài 1 – 25)
    // =========================================================
    "n5-bai01": {
        "title": "Sinh viên mới đến Nhật",
        "passage": "はじめまして。[わたし|tôi]はナムです。ベトナムから来ました。さくら[大学|だいがく · trường đại học]の[学生|がくせい · sinh viên]です。あの人は木村[先生|せんせい · thầy/cô giáo]です。木村先生は日本語の[教師|きょうし · giáo viên]です。どうぞよろしくお願いします。",
        "passageVi": "Rất hân hạnh được làm quen. Tôi là Nam. Tôi đến từ Việt Nam. Tôi là sinh viên Đại học Sakura. Người kia là cô Kimura. Cô Kimura là giáo viên tiếng Nhật. Rất mong nhận được sự giúp đỡ.",
        "question": "Nam hiện đang làm nghề gì?",
        "answer": "Sinh viên Đại học Sakura.",
        "others": [
            "Giáo viên tiếng Nhật.",
            "Nhân viên công ty."
        ]
    },
    "n5-bai02": {
        "title": "Chiếc cặp trên bàn",
        "passage": "これは[わたし|tôi]のかばんです。かばんの中に日本語の[本|ほん · sách]と[辞書|じしょ · từ điển]があります。[それ|cái đó]はリンさんの[ノート|vở]です。机の上の[かぎ|chìa khóa]は先生のものです。",
        "passageVi": "Đây là chiếc cặp của tôi. Trong cặp có sách tiếng Nhật và từ điển. Đó là quyển vở của bạn Linh. Chìa khóa ở trên bàn là của thầy giáo.",
        "question": "Trong cặp của nhân vật có những gì?",
        "answer": "Sách tiếng Nhật và từ điển.",
        "others": [
            "Quyển vở và chìa khóa.",
            "Tạp chí và báo."
        ]
    },
    "n5-bai03": {
        "title": "Tham quan trường học",
        "passage": "[ここ|chỗ này]はさくら大学の[受付|うけつけ · quầy lễ tân]です。[教室|きょうしつ · phòng học]は二階です。[食堂|しょくどう · nhà ăn]は地下にあります。食堂のカレーは五百円で、とてもおいしいです。",
        "passageVi": "Đây là quầy lễ tân của Đại học Sakura. Phòng học ở tầng hai. Nhà ăn nằm ở tầng hầm. Món cà ri ở nhà ăn giá 500 yên và rất ngon.",
        "question": "Nhà ăn của trường nằm ở đâu?",
        "answer": "Ở tầng hầm.",
        "others": [
            "Ở tầng hai.",
            "Ngay cạnh quầy lễ tân."
        ]
    },
    "n5-bai04": {
        "title": "Một ngày của nhân viên văn phòng",
        "passage": "わたしは毎朝六時に[起きます|おきます · thức dậy]。九時から五時まで会社で[働きます|はたらきます · làm việc]。昼は十二時から一時まで[休みます|やすみます · nghỉ ngơi]。夜は家で一時間日本語を[勉強します|べんきょうします · học]から、十一時に[寝ます|ねます · đi ngủ]。",
        "passageVi": "Mỗi sáng tôi thức dậy lúc 6 giờ. Tôi làm việc ở công ty từ 9 giờ đến 5 giờ. Buổi trưa tôi nghỉ từ 12 giờ đến 1 giờ. Buổi tối tôi học tiếng Nhật ở nhà một tiếng rồi đi ngủ lúc 11 giờ.",
        "question": "Buổi tối nhân vật làm gì trước khi đi ngủ?",
        "answer": "Học tiếng Nhật ở nhà.",
        "others": [
            "Làm thêm ở ngân hàng.",
            "Đi mua đồ ở bách hóa."
        ]
    },
    "n5-bai05": {
        "title": "Chuyến đi Kyoto chủ nhật",
        "passage": "次の日曜日に[友達|ともだち · bạn bè]と京都へ[行きます|いきます · đi]。大阪[駅|えき · nhà ga]から[電車|でんしゃ · tàu điện]で行きます。夕方六時に家へ[帰ります|かえります · trở về]。来月は家族と北海道へ[飛行機|ひこうき · máy bay]で行きます。",
        "passageVi": "Chủ nhật tới tôi sẽ đi Kyoto cùng bạn. Chúng tôi đi bằng tàu điện từ ga Osaka. Chiều tối lúc 6 giờ tôi sẽ về nhà. Tháng sau tôi sẽ đi Hokkaido cùng gia đình bằng máy bay.",
        "question": "Chủ nhật tới nhân vật đi Kyoto bằng phương tiện gì?",
        "answer": "Bằng tàu điện.",
        "others": [
            "Bằng máy bay.",
            "Bằng thuyền."
        ]
    },
    "n5-bai06": {
        "title": "Buổi sáng cuối tuần",
        "passage": "土曜日の朝、パンと卵を[食べます|たべます · ăn]。それからコーヒーを[飲みます|のみます · uống]と、[新聞|しんぶん · báo]を[読みます|よみます · đọc]。午後はスーパーで野菜と果物を[買います|かいます · mua]。夜は映画を[見ます|みます · xem]。",
        "passageVi": "Sáng thứ Bảy, tôi ăn bánh mì và trứng. Sau khi uống cà phê, tôi đọc báo. Buổi chiều tôi mua rau và hoa quả ở siêu thị. Buổi tối tôi xem phim.",
        "question": "Nhân vật đi siêu thị vào lúc nào?",
        "answer": "Chiều thứ Bảy.",
        "others": [
            "Sáng sớm thứ Bảy.",
            "Tối Chủ nhật."
        ]
    },
    "n5-bai07": {
        "title": "Món quà sinh nhật",
        "passage": "きのうは母の誕生日でした。わたしは母に花を[あげました|tặng]。兄は時計を[送りました|おくりました · gửi tặng]。母はとても喜びました。夜、わたしは日本語で短い[手紙|てがみ · bức thư]を書いて渡しました。",
        "passageVi": "Hôm qua là sinh nhật của mẹ. Tôi đã tặng hoa cho mẹ. Anh trai đã gửi tặng một chiếc đồng hồ. Mẹ rất vui. Buổi tối, tôi viết một bức thư ngắn bằng tiếng Nhật và trao cho mẹ.",
        "question": "Anh trai đã gửi tặng mẹ món quà gì?",
        "answer": "Một chiếc đồng hồ.",
        "others": [
            "Một bó hoa.",
            "Một cuốn từ điển."
        ]
    },
    "n5-bai08": {
        "title": "Thị trấn nơi tôi sống",
        "passage": "わたしの町は[静か|しずか · yên tĩnh]で、[きれい|đẹp, sạch sẽ]な町です。駅の近くに[有名|ゆうめい · nổi tiếng]なパン屋があります。店の人はとても[親切|しんせつ · tốt bụng, thân thiện]です。公園の桜は春になると本当にきれいです。",
        "passageVi": "Thị trấn của tôi là một nơi yên tĩnh và sạch đẹp. Gần nhà ga có một tiệm bánh mì nổi tiếng. Nhân viên ở tiệm rất thân thiện. Hoa anh đào ở công viên khi sang xuân thực sự rất đẹp.",
        "question": "Gần nhà ga có địa điểm nào nổi tiếng?",
        "answer": "Một tiệm bánh mì.",
        "others": [
            "Một bệnh viện lớn.",
            "Một rạp chiếu phim náo nhiệt."
        ]
    },
    "n5-bai09": {
        "title": "Sở thích nấu ăn",
        "passage": "リンさんは[料理|りょうり · nấu ăn, món ăn]が[好き|すき · thích]です。特に日本料理が[上手|じょうず · giỏi, khéo]です。でも、甘い[飲み物|のみもの · đồ uống]はあまり好きではありません。今日は[時間|じかん · thời gian]がありますから、家で天ぷらを作ります。",
        "passageVi": "Bạn Linh thích nấu ăn. Đặc biệt bạn ấy làm món Nhật rất khéo. Tuy nhiên, bạn ấy không thích đồ uống ngọt lắm. Hôm nay vì có thời gian nên bạn ấy làm món Tempura ở nhà.",
        "question": "Điều nào đúng về bạn Linh?",
        "answer": "Làm món Nhật khéo nhưng không chuộng đồ uống ngọt.",
        "others": [
            "Rất thích các loại nước ngọt.",
            "Hôm nay bận nên ăn ở ngoài."
        ]
    },
    "n5-bai10": {
        "title": "Công viên gần nhà",
        "passage": "家の[隣|となり · bên cạnh]に小さな公園があります。公園の中に大きい[木|き · cây]とベンチがあります。ベンチの上に白い[猫|ねこ · con mèo]が[います|có, ở (người/động vật)]。公園の前に便利なコンビニもあります。",
        "passageVi": "Bên cạnh nhà tôi có một công viên nhỏ. Trong công viên có cây lớn và ghế dài. Trên ghế dài có một chú mèo trắng. Phía trước công viên cũng có một cửa hàng tiện lợi.",
        "question": "Chú mèo trắng đang ở đâu?",
        "answer": "Trên chiếc ghế dài trong công viên.",
        "others": [
            "Trước cửa hàng tiện lợi.",
            "Trên ngọn cây lớn."
        ]
    },
    "n5-bai11": {
        "title": "Gửi bưu phẩm về quê",
        "passage": "郵便局でベトナムへ荷物を送りました。箱の中にりんごが[五つ|いつつ · năm quả]とお菓子が[三つ|みっつ · ba gói]あります。船便は一か月ぐらい[かかります|tốn, mất (thời gian/tiền)]から、[航空便|こうくうびん · đường hàng không]で送りました。",
        "passageVi": "Tôi đã gửi kiện hàng về Việt Nam ở bưu điện. Trong thùng có 5 quả táo và 3 gói bánh kẹo. Vì đường biển mất khoảng một tháng nên tôi gửi bằng đường hàng không.",
        "question": "Vì sao nhân vật chọn gửi bằng đường hàng không?",
        "answer": "Vì gửi đường biển mất khoảng một tháng.",
        "others": [
            "Vì đường biển không nhận gửi bánh kẹo.",
            "Vì đường hàng không rẻ hơn."
        ]
    },
    "n5-bai12": {
        "title": "Thời tiết hôm qua và hôm nay",
        "passage": "きのうは強い[雨|あめ · cơn mưa]で、とても寒かったです。でも、今日はいい[天気|てんき · thời tiết]で、[暖かい|あたたかい · ấm áp]です。京都の紅葉の[季節|きせつ · mùa]ですから、駅には人が[多い|おおい · đông, nhiều]です。",
        "passageVi": "Hôm qua trời mưa to và rất lạnh. Thế nhưng hôm nay thời tiết đẹp và ấm áp. Vì đang là mùa lá đỏ ở Kyoto nên ở nhà ga có rất đông người.",
        "question": "Thời tiết hôm nay như thế nào?",
        "answer": "Đẹp trời và ấm áp.",
        "others": [
            "Mưa to và rất lạnh.",
            "Nhiều mây và có tuyết."
        ]
    },
    "n5-bai13": {
        "title": "Mong muốn cho kỳ nghỉ",
        "passage": "わたしは今、新しい自転車が[欲しい|ほしい · muốn có]です。週末は公園を[散歩します|さんぽします · đi dạo]から、海の近くの店へ魚を[食べに|たべに · để ăn]行きたいです。きのうはたくさん働いて、少し[疲れました|つかれました · mệt]。",
        "passageVi": "Bây giờ tôi muốn có một chiếc xe đạp mới. Cuối tuần sau khi đi dạo công viên, tôi muốn đến quán gần biển để ăn cá. Hôm qua làm việc nhiều nên tôi hơi mệt.",
        "question": "Thứ mà nhân vật đang muốn mua hiện tại là gì?",
        "answer": "Một chiếc xe đạp mới.",
        "others": [
            "Một chiếc ô tô mới.",
            "Một chiếc máy ảnh."
        ]
    },
    "n5-bai14": {
        "title": "Trong lớp học tiếng Nhật",
        "passage": "部屋が少し暑いですから、窓を[開けて|あけて · mở]ください。先生は今、黒板に漢字を書いています。わからない言葉は辞書を[使って|つかって · sử dụng]調べます。授業の後で、電気を[消して|けして · tắt]帰ります。",
        "passageVi": "Vì phòng hơi nóng nên xin hãy mở cửa sổ. Hiện thầy giáo đang viết chữ Hán lên bảng. Từ nào không hiểu thì dùng từ điển để tra. Sau buổi học, chúng tôi tắt điện rồi ra về.",
        "question": "Vì sao người nói nhờ mở cửa sổ?",
        "answer": "Vì trong phòng hơi nóng.",
        "others": [
            "Vì đèn trong phòng bị hỏng.",
            "Vì trời bên ngoài đang mưa."
        ]
    },
    "n5-bai15": {
        "title": "Nội quy bảo tàng",
        "passage": "この美術館では[写真|しゃしん · bức ảnh]を撮ってはいけません。大きい荷物はロッカーに[置いて|おいて · đặt, cất]ください。ロビーではパンフレットをもらってもいいです。わたしの姉はこの美術館の近くに住んでいます。",
        "passageVi": "Trong bảo tàng mỹ thuật này không được chụp ảnh. Hành lý lớn xin hãy để vào tủ khóa. Ở sảnh chờ bạn có thể lấy tờ giới thiệu. Chị gái tôi đang sống gần bảo tàng này.",
        "question": "Ở bảo tàng này, khách tham quan được phép làm gì?",
        "answer": "Lấy tờ giới thiệu ở sảnh chờ.",
        "others": [
            "Chụp ảnh trong phòng trưng bày.",
            "Mang hành lý lớn vào phòng tranh."
        ]
    },
    "n5-bai16": {
        "title": "Đường đến công ty",
        "passage": "毎朝シャワーを[浴びて|あびて · tắm vòi sen]、朝ごはんを食べてから家を出ます。みどり駅から電車に[乗って|のって · lên tàu]、東京駅で地下鉄に[乗り換えます|のりかえます · đổi tàu]。会社の近くの銀行でお金を[下ろして|おろして · rút tiền]から事務所へ入ります。",
        "passageVi": "Mỗi sáng tôi tắm vòi sen, ăn sáng rồi mới ra khỏi nhà. Tôi lên tàu từ ga Midori rồi đổi sang tàu điện ngầm ở ga Tokyo. Sau khi rút tiền ở ngân hàng gần công ty, tôi bước vào văn phòng.",
        "question": "Nhân vật đổi sang tàu điện ngầm ở ga nào?",
        "answer": "Ga Tokyo.",
        "others": [
            "Ga Midori.",
            "Ga trước cửa ngân hàng."
        ]
    },
    "n5-bai17": {
        "title": "Bị cảm lạnh",
        "passage": "きのうから熱がありますから、病院へ行きました。医者に「今晩はお風呂に入らないでください。[薬|くすり · thuốc]を飲んで、早く寝なければなりません」と言われました。あしたの会議は[心配|しんぱい · lo lắng]しなくてもいいです。",
        "passageVi": "Vì bị sốt từ hôm qua nên tôi đã đi bệnh viện. Bác sĩ dặn: “Tối nay đừng tắm bồn. Bạn phải uống thuốc và đi ngủ sớm”. Cuộc họp ngày mai thì không cần phải lo lắng.",
        "question": "Bác sĩ dặn nhân vật không được làm gì tối nay?",
        "answer": "Không được tắm bồn.",
        "others": [
            "Không được uống nước ấm.",
            "Không được ăn cháo."
        ]
    },
    "n5-bai18": {
        "title": "Câu lạc bộ âm nhạc",
        "passage": "わたしの[趣味|しゅみ · sở thích]は音楽です。ピアノを[弾く|ひく · chơi đàn]ことができます。友達のタムさんは日本の古い切手を[集めて|あつめて · sưu tầm]います。休みの日は二人で日本の歌を[歌います|うたいます · hát]。",
        "passageVi": "Sở thích của tôi là âm nhạc. Tôi có thể chơi đàn piano. Bạn Tâm của tôi thì đang sưu tầm tem cổ của Nhật. Vào ngày nghỉ, hai đứa thường cùng nhau hát các bài hát tiếng Nhật.",
        "question": "Sở thích của bạn Tâm là gì?",
        "answer": "Sưu tầm tem cổ của Nhật.",
        "others": [
            "Dạy đàn piano.",
            "Lái xe đi du lịch."
        ]
    },
    "n5-bai19": {
        "title": "Trải nghiệm leo núi Phú Sĩ",
        "passage": "去年の夏、一度だけ富士山に[登った|のぼった · đã leo]ことがあります。山の上はとても寒くなりましたが、朝の空は本当にきれいでした。帰ってから部屋の[掃除|そうじ · dọn dẹp]と[洗濯|せんたく · giặt giũ]をして、すぐ眠くなりました。",
        "passageVi": "Mùa hè năm ngoái, tôi đã từng leo núi Phú Sĩ một lần. Trên đỉnh núi trời trở nên rất lạnh, nhưng bầu trời buổi sáng thực sự tuyệt đẹp. Sau khi về nhà, tôi dọn phòng và giặt đồ rồi buồn ngủ ngay.",
        "question": "Nhân vật đã leo núi Phú Sĩ vào thời điểm nào?",
        "answer": "Mùa hè năm ngoái.",
        "others": [
            "Mùa đông năm nay.",
            "Tuần trước."
        ]
    },
    "n5-bai20": {
        "title": "Rủ bạn đi sửa máy tính",
        "passage": "パソコンが動かないから、土曜日に秋葉原へ[修理|しゅうり · sửa chữa]に行くよ。君も一緒に来ない？帰りに新しい[ことば|từ vựng]の本を[調べる|しらべる · tìm xem, tra cứu]つもりだ。ビザの書類も来週までに[要る|いる · cần]んだ。",
        "passageVi": "Vì máy tính không chạy nên thứ Bảy này tớ sẽ đi Akihabara để sửa đấy. Cậu có đi cùng không? Lúc về tớ định tìm xem sách từ vựng mới. Hồ sơ xin visa tuần sau cũng cần rồi.",
        "question": "Vì sao người nói đi Akihabara vào thứ Bảy?",
        "answer": "Để mang máy tính đi sửa.",
        "others": [
            "Để nộp hồ sơ xin visa.",
            "Để tiễn bạn ra sân bay."
        ]
    },
    "n5-bai21": {
        "title": "Dự đoán trận bóng tối nay",
        "passage": "今夜のサッカーの試合は日本のチームが[勝つ|かつ · thắng]と[思います|おもいます · nghĩ rằng]。昼のニュースでも「今日の選手はとても元気だ」と[言って|いって · nói]いました。このアプリは試合の時間がすぐわかって、とても[役に立ちます|やくにたちます · hữu ích]。",
        "passageVi": "Trận bóng đá tối nay tôi nghĩ đội tuyển Nhật Bản sẽ thắng. Bản tin buổi trưa cũng nói rằng: “Các cầu thủ hôm nay rất sung sức”. Ứng dụng này xem được ngay giờ thi đấu nên rất hữu ích.",
        "question": "Ứng dụng được nhắc đến giúp ích điều gì?",
        "answer": "Xem nhanh thời gian thi đấu.",
        "others": [
            "Mua vé tàu điện giá rẻ.",
            "Dạy cách chơi bóng đá."
        ]
    },
    "n5-bai22": {
        "title": "Người mặc áo khoác nâu",
        "passage": "あそこで茶色の[コート|áo khoác dài]を[着て|きて · mặc]いる人はマイさんです。マイさんがきのう作ったケーキはとてもおいしかったです。白い帽子を[かぶって|đội (mũ)]いる男の子はマイさんの弟です。",
        "passageVi": "Người đang mặc chiếc áo khoác màu nâu đằng kia là bạn Mai. Chiếc bánh kem mà Mai làm hôm qua rất ngon. Cậu bé đang đội mũ trắng là em trai của Mai.",
        "question": "Em trai của Mai có đặc điểm nhận dạng nào?",
        "answer": "Đang đội chiếc mũ màu trắng.",
        "others": [
            "Đang mặc áo khoác màu nâu.",
            "Đang cầm chiếc bánh kem."
        ]
    },
    "n5-bai23": {
        "title": "Chỉ đường đến thư viện",
        "passage": "図書館へ行くとき、この道をまっすぐ[歩いて|あるいて · đi bộ]ください。白い[橋|はし · cây cầu]を[渡って|わたって · băng qua]、二つ目の角を右へ[曲がります|まがります · rẽ, quẹo]。切符を買うとき、この黒いボタンを押してください。",
        "passageVi": "Khi đi đến thư viện, bạn hãy đi bộ thẳng con đường này. Đi qua cây cầu màu trắng rồi rẽ phải ở góc đường thứ hai. Khi mua vé, hãy bấm nút màu đen này.",
        "question": "Sau khi đi qua cây cầu trắng, cần đi tiếp như thế nào?",
        "answer": "Rẽ phải ở góc đường thứ hai.",
        "others": [
            "Rẽ trái ngay trước cầu.",
            "Đi thẳng thêm ba cây cầu nữa."
        ]
    },
    "n5-bai24": {
        "title": "Người bạn tốt bụng",
        "passage": "引っ越しの日、佐藤さんが車で荷物を運んでくれました。母はわたしに暖かいセーターを[送って|おくって · gửi]くれました。来週、ベトナムの友達が来ますから、わたしが大阪の町を[案内します|あんないします · dẫn đi tham quan]。",
        "passageVi": "Vào ngày chuyển nhà, anh Sato đã chở giúp hành lý bằng ô tô cho tôi. Mẹ thì gửi cho tôi một chiếc áo len ấm. Tuần sau bạn người Việt Nam sang chơi nên tôi sẽ dẫn bạn tham quan thành phố Osaka.",
        "question": "Anh Sato đã giúp nhân vật việc gì?",
        "answer": "Dùng ô tô chở giúp hành lý khi chuyển nhà.",
        "others": [
            "Gửi tặng một chiếc áo len ấm.",
            "Dẫn bạn đi tham quan Osaka."
        ]
    },
    "n5-bai25": {
        "title": "Kế hoạch khi về quê",
        "passage": "[もし|nếu]夏休みが長かったら、[田舎|いなか · quê nhà]へ帰りたいです。駅に[着いたら|ついたら · sau khi đến nơi]、すぐ祖母に電話します。お金があまり[足りなくても|たりなくても · dù không đủ lắm]、家族と一緒にご飯を食べたら幸せです。",
        "passageVi": "Nếu kỳ nghỉ hè dài, tôi muốn về thăm quê. Khi đến nhà ga, tôi sẽ gọi điện ngay cho bà. Dù tiền bạc không dư dả lắm, chỉ cần được ăn cơm cùng gia đình là tôi thấy hạnh phúc.",
        "question": "Nhân vật dự định làm gì ngay khi tới nhà ga?",
        "answer": "Gọi điện cho bà.",
        "others": [
            "Đi mua vé tàu khứ hồi.",
            "Tìm khách sạn gần nhà ga."
        ]
    },

    // =========================================================
    // JLPT N4 — Minna no Nihongo II (Bài 26 – 50)
    // =========================================================
    "n4-bai26": {
        "title": "Lý do đến muộn buổi họp",
        "passage": "今朝はバスがなかなか来なかったんです。急いで走りましたが、九時の会議に五分[遅れて|おくれて · bị trễ]しまいました。午後からのボランティアにはぜひ[参加したい|さんかしたい · muốn tham gia]んですが、[申し込み|もうしこみ · đăng ký]はどこですか。",
        "passageVi": "Sáng nay xe buýt mãi mà chẳng tới. Dù đã vội chạy đi nhưng tôi vẫn bị trễ cuộc họp lúc 9 giờ mất 5 phút. Buổi chiều tôi rất muốn tham gia hoạt động tình nguyện, không biết đăng ký ở đâu nhỉ?",
        "question": "Vì sao nhân vật bị trễ cuộc họp buổi sáng?",
        "answer": "Vì xe buýt mãi không tới.",
        "others": [
            "Vì quên lịch họp lúc 9 giờ.",
            "Vì bận đi đăng ký tình nguyện."
        ]
    },
    "n4-bai27": {
        "title": "Căn hộ mới gần biển",
        "passage": "先月引っ越したマンションの窓から海が[見えます|みえます · nhìn thấy được]。朝は鳥の声もよく[聞こえます|きこえます · nghe thấy]。でも、このマンションでは[ペット|thú cưng]を[飼う|かう · nuôi]ことができません。駅の前に新しいスーパーが[できました|được xây xong]から便利です。",
        "passageVi": "Từ cửa sổ chung cư mới chuyển đến tháng trước có thể nhìn thấy biển. Buổi sáng còn nghe rõ cả tiếng chim hót. Tuy nhiên, ở chung cư này không được nuôi thú cưng. Trước ga mới mở một siêu thị nên rất tiện.",
        "question": "Điều gì không được phép làm ở chung cư này?",
        "answer": "Nuôi thú cưng.",
        "others": [
            "Mở cửa sổ vào buổi sáng.",
            "Đi mua đồ ở trước nhà ga."
        ]
    },
    "n4-bai28": {
        "title": "Quán cà phê quen thuộc",
        "passage": "わたしはいつも音楽を聞きながらレポートを書きます。駅前の喫茶店はコーヒーもおいしいし、値段も安いですから、学生によく[売れて|うれて · bán chạy]います。店員さんも[まじめ|chăm chỉ, nghiêm túc]で[熱心|ねっしん · nhiệt tình]ですから、毎週[通って|かよって · lui tới đều đặn]います。",
        "passageVi": "Tôi luôn vừa nghe nhạc vừa viết báo cáo. Quán nước trước ga vừa có cà phê ngon lại vừa rẻ nên bán rất chạy cho sinh viên. Nhân viên cũng chăm chỉ và nhiệt tình nên tuần nào tôi cũng ghé.",
        "question": "Vì sao nhân vật ghé quán cà phê trước ga hằng tuần?",
        "answer": "Cà phê ngon, giá rẻ và nhân viên nhiệt tình.",
        "others": [
            "Vì quán mở cửa suốt đêm.",
            "Vì nhân vật làm thêm ở đó."
        ]
    },
    "n4-bai29": {
        "title": "Bỏ quên túi trên tàu",
        "passage": "家に帰ると、部屋の電気が[ついて|đang bật sáng]いました。かばんを開けようとしましたが、電車の網棚に[忘れて|わすれて · quên]しまったことに気づきました。すぐ駅へ電話すると、青い袋は落とさずそのまま残っていました。お気に入りの皿も[割れなくて|われなくて · không bị vỡ]よかったです。",
        "passageVi": "Khi về đến nhà, đèn trong phòng vẫn đang bật sáng. Tôi định mở cặp nhưng chợt nhận ra mình đã để quên trên giá hành lý tàu điện. Gọi điện ngay cho nhà ga thì chiếc túi màu xanh vẫn còn nguyên. Thật may là chiếc đĩa yêu thích bên trong cũng không bị vỡ.",
        "question": "Nhân vật đã để quên đồ ở đâu?",
        "answer": "Trên giá hành lý của tàu điện.",
        "others": [
            "Ở quán ăn cạnh nhà ga.",
            "Trước cửa căn hộ."
        ]
    },
    "n4-bai30": {
        "title": "Chuẩn bị phòng họp",
        "passage": "あしたの会議のために、壁にスケジュールが[貼って|はって · dán]あります。机の上には資料もきれいに[並べて|ならべて · xếp, bày]あります。飲み物は始まる前に冷蔵庫に入れておきます。終わったら、いすを元の場所へ[戻して|もどして · để lại chỗ cũ]ください。",
        "passageVi": "Để phục vụ cuộc họp ngày mai, lịch trình đã được dán sẵn trên tường. Trên bàn, tài liệu cũng được xếp ngay ngắn. Đồ uống sẽ được cho trước vào tủ lạnh trước giờ bắt đầu. Khi họp xong, xin hãy xếp ghế về chỗ cũ.",
        "question": "Việc nào sẽ được làm trước khi cuộc họp bắt đầu?",
        "answer": "Cho đồ uống vào tủ lạnh.",
        "others": [
            "Gỡ lịch trình trên tường xuống.",
            "Cất toàn bộ tài liệu vào tủ."
        ]
    },
    "n4-bai31": {
        "title": "Dự định cho kỳ thi JLPT",
        "passage": "今年の十二月にN3の試験を[受ける|うける · dự thi]つもりです。合格するために、毎日新しい単語を二十個覚えるように[続けよう|つづけよう · cùng tiếp tục]と思っています。来月の[連休|れんきゅう · kỳ nghỉ dài ngày]は旅行に行かないで、家で模擬試験をします。",
        "passageVi": "Tôi dự định thi N3 vào tháng 12 năm nay. Để thi đỗ, tôi định duy trì việc học thuộc 20 từ mới mỗi ngày. Kỳ nghỉ lễ dài ngày tháng sau tôi sẽ không đi du lịch mà ở nhà làm đề thi thử.",
        "question": "Nhân vật dự định làm gì vào kỳ nghỉ dài ngày tháng sau?",
        "answer": "Ở nhà làm đề thi thử.",
        "others": [
            "Đi du lịch cùng bạn bè.",
            "Đăng ký khóa học tiếng Anh."
        ]
    },
    "n4-bai32": {
        "title": "Lời khuyên trước ngày thi",
        "passage": "明日は大切な試験ですから、今夜は早く寝たほうがいいですよ。夕方は空が[曇って|くもって · nhiều mây]きましたから、朝は雨が降るかもしれません。傘を持って行けば安心です。毎日よく勉強しましたから、きっと[合格します|ごうかくします · thi đỗ]よ。",
        "passageVi": "Ngày mai là kỳ thi quan trọng nên tối nay bạn nên ngủ sớm đi nhé. Chiều tối bầu trời bắt đầu nhiều mây nên sáng mai có lẽ sẽ mưa. Mang theo ô sẽ yên tâm hơn. Bạn đã học rất chăm mỗi ngày nên chắc chắn sẽ đỗ thôi.",
        "question": "Vì sao người nói khuyên nên mang theo ô sáng mai?",
        "answer": "Vì trời chuyển nhiều mây, sáng mai có thể mưa.",
        "others": [
            "Vì sáng mai trời nắng rất gắt.",
            "Vì phòng thi ở rất xa nhà ga."
        ]
    },
    "n4-bai33": {
        "title": "Biển báo ở công trường",
        "passage": "工場の入口に「ヘルメットをかぶれ」「ここにゴミを[投げる|なげる · ném, vứt]な」と書いてあります。みんなの安全のために、規則は必ず[守らなければ|まもらなければ · phải tuân thủ]なりません。危険な場所には「立入禁止」という印もあります。",
        "passageVi": "Ở lối vào nhà máy có ghi “Hãy đội mũ bảo hộ” và “Cấm vứt rác ở đây”. Vì sự an toàn của mọi người, nhất định phải tuân thủ nội quy. Ở khu vực nguy hiểm còn có biển “Cấm vào”.",
        "question": "Biển “立入禁止” mang ý nghĩa gì trong đoạn văn?",
        "answer": "Cấm đi vào khu vực nguy hiểm.",
        "others": [
            "Nơi tập kết rác của nhà máy.",
            "Chỗ phát mũ bảo hộ miễn phí."
        ]
    },
    "n4-bai34": {
        "title": "Lắp kệ sách mới",
        "passage": "説明書に書いてあるとおりに、本棚を[組み立てました|くみたてました · lắp ráp]。赤い線のとおりに板を合わせて、ねじを締めます。全部終わったあとで、小さい部品が一つ余っていることに[気がつきました|きがつきました · nhận ra]。もう一度最初から確かめます。",
        "passageVi": "Tôi đã lắp ráp chiếc kệ sách theo đúng như sách hướng dẫn. Tôi khớp các tấm gỗ theo đường kẻ đỏ rồi vặn ốc. Sau khi làm xong hết, tôi mới nhận ra còn thừa một linh kiện nhỏ nên kiểm tra lại từ đầu.",
        "question": "Nhân vật phát hiện ra điều gì sau khi lắp xong kệ sách?",
        "answer": "Còn thừa ra một linh kiện nhỏ.",
        "others": [
            "Làm mất tờ hướng dẫn sử dụng.",
            "Kệ sách quá to so với căn phòng."
        ]
    },
    "n4-bai35": {
        "title": "Mùa hoa anh đào nở",
        "passage": "四月になれば、川の近くの桜が一斉に[咲きます|さきます · nở hoa]。天気がよければ、週末にシートを広げてお花見をしましょう。もし場所が分からなければ、駅の案内所で聞けば[正しい|ただしい · chính xác]地図をもらえます。",
        "passageVi": "Hễ sang tháng Tư, hoa anh đào ven sông sẽ đồng loạt nở rộ. Nếu thời tiết đẹp, cuối tuần chúng mình hãy trải thảm ngắm hoa nhé. Nếu không rõ đường, chỉ cần hỏi quầy thông tin ở ga là sẽ nhận được bản đồ chính xác.",
        "question": "Nếu không biết đường, có thể xin bản đồ ở đâu?",
        "answer": "Ở quầy thông tin tại nhà ga.",
        "others": [
            "Ở cửa hàng hoa ven sông.",
            "Ở đồn cảnh sát cuối phố."
        ]
    },
    "n4-bai36": {
        "title": "Thói quen tốt mỗi ngày",
        "passage": "日本へ来たばかりのときは、漢字がほとんど読めませんでした。毎日新聞を少しずつ読むようにしてから、半年で簡単な記事が読めるように[なりました|trở nên]。将来自分の店を持てるように、毎月少しずつ[貯金して|ちょきんして · tiết kiệm tiền]います。",
        "passageVi": "Hồi mới sang Nhật, tôi hầu như không đọc được chữ Hán. Từ khi cố gắng đọc báo từng chút mỗi ngày, sau nửa năm tôi đã có thể đọc được các bài viết đơn giản. Để tương lai mở được cửa tiệm riêng, mỗi tháng tôi đều tiết kiệm một khoản nhỏ.",
        "question": "Nhân vật tiết kiệm tiền hằng tháng để làm gì?",
        "answer": "Để mở được cửa tiệm riêng trong tương lai.",
        "others": [
            "Để đặt mua báo tiếng Nhật cả năm.",
            "Để đổi sang căn hộ rộng hơn."
        ]
    },
    "n4-bai37": {
        "title": "Buổi sáng trên tàu đông người",
        "passage": "今朝の電車はとても混んでいて、隣の人に足を[踏まれました|ふまれました · bị giẫm lên]。でも、会社で先週の企画書について部長に[褒められました|ほめられました · được khen]。帰りに先輩に食事に[誘われて|さそわれて · được rủ]、楽しい一日になりました。",
        "passageVi": "Tàu điện sáng nay rất đông nên tôi bị người bên cạnh giẫm vào chân. Tuy vậy, đến công ty tôi lại được trưởng phòng khen về bản kế hoạch tuần trước. Lúc về còn được tiền bối rủ đi ăn nên thành ra lại là một ngày thật vui.",
        "question": "Chuyện vui nào đã xảy ra ở công ty?",
        "answer": "Được trưởng phòng khen về bản kế hoạch.",
        "others": [
            "Được nghỉ làm sớm buổi chiều.",
            "Tìm được chỗ ngồi trống trên tàu."
        ]
    },
    "n4-bai38": {
        "title": "Niềm vui trồng rau trên ban công",
        "passage": "ベランダでトマトを[育てる|そだてる · trồng, chăm sóc]のはとても楽しいです。毎朝水をやるのを忘れないようにカレンダーに印をつけています。自分で育てた野菜を食べるのは[気持ちがいい|きもちがいい · dễ chịu, sảng khoái]ものです。",
        "passageVi": "Việc trồng cà chua ngoài ban công rất thú vị. Để không quên tưới nước mỗi sáng, tôi đánh dấu lên lịch. Ăn rau quả do chính tay mình trồng mang lại cảm giác thật tuyệt.",
        "question": "Nhân vật đánh dấu lên lịch để làm gì?",
        "answer": "Để không quên tưới nước mỗi sáng.",
        "others": [
            "Để nhớ ngày đi mua hạt giống.",
            "Để ghi số quả cà chua thu hoạch."
        ]
    },
    "n4-bai39": {
        "title": "Cơn bão đêm qua",
        "passage": "ゆうべの台風で公園の古い木が[倒れて|たおれて · bị đổ]、びっくりしました。電車も遅れたので、いつもより三十分早く家を出ました。無事に試験会場へ着いて、本当に[安心しました|あんしんしました · yên tâm]。",
        "passageVi": "Cơn bão đêm qua làm cây cổ thụ ở công viên bị đổ khiến tôi giật mình. Vì tàu điện cũng bị trễ nên tôi đã ra khỏi nhà sớm hơn thường lệ 30 phút. Đến được điểm thi an toàn làm tôi thực sự nhẹ nhõm.",
        "question": "Nhân vật đã xử lý thế nào khi tàu bị trễ do bão?",
        "answer": "Ra khỏi nhà sớm hơn 30 phút.",
        "others": [
            "Xin dời lịch thi sang tuần sau.",
            "Đi bộ đến thẳng công viên."
        ]
    },
    "n4-bai40": {
        "title": "Thử chiếc áo khoác mùa đông",
        "passage": "ネットで見たコートのサイズが[合う|あう · vừa vặn]かどうか心配だったので、直接店へ行って着てみました。重さも軽くてちょうどよかったです。[出発する|しゅっぱつする · khởi hành]前にポケットの数も[確かめて|たしかめて · kiểm tra lại]から買いました。",
        "passageVi": "Vì lo không biết cỡ chiếc áo khoác xem trên mạng có vừa không nên tôi đã ra tận cửa hàng mặc thử. Áo vừa nhẹ lại vừa vặn. Trước khi khởi hành đi du lịch, tôi còn kiểm tra kỹ số túi áo rồi mới mua.",
        "question": "Vì sao nhân vật ra trực tiếp cửa hàng thay vì đặt ngay trên mạng?",
        "answer": "Để mặc thử xem kích cỡ có vừa không.",
        "others": [
            "Vì trên mạng đã hết hàng.",
            "Để đổi lại chiếc áo bị lỗi."
        ]
    },
    "n4-bai41": {
        "title": "Món quà mừng đỗ kỳ thi",
        "passage": "日本語の試験に合格したとき、先生にきれいな万年筆を[くださいました|tặng cho tôi (tôn kính)]。祖母からは暖かい手袋を[いただきました|nhận được (khiêm nhường)]。わたしは毎日庭の花に水を[やって|tưới (cho cây)]、大切に育てています。",
        "passageVi": "Khi đỗ kỳ thi tiếng Nhật, thầy giáo đã tặng cho tôi một chiếc bút máy rất đẹp. Từ bà ngoại, tôi nhận được một đôi găng tay ấm áp. Hằng ngày tôi tưới nước cho hoa trong vườn và chăm sóc thật cẩn thận.",
        "question": "Thầy giáo đã tặng món quà gì khi nhân vật thi đỗ?",
        "answer": "Một chiếc bút máy.",
        "others": [
            "Một đôi găng tay ấm.",
            "Một chậu hoa nhỏ."
        ]
    },
    "n4-bai42": {
        "title": "Chiếc bình giữ nhiệt tiện lợi",
        "passage": "この水筒はお湯を温かいまま持って行くのにとても便利です。朝お湯を[沸かして|わかして · đun sôi]お茶を入れておけば、夕方まで温かいです。将来通訳になるために、[教育|きょういく · giáo dục]や経済のニュースも毎日聞いています。",
        "passageVi": "Chiếc bình nước này rất tiện để mang theo nước nóng giữ nhiệt. Buổi sáng chỉ cần đun sôi nước và pha trà sẵn thì đến chiều tối vẫn còn ấm. Để trở thành phiên dịch viên trong tương lai, mỗi ngày tôi đều nghe thêm tin tức giáo dục và kinh tế.",
        "question": "Mục tiêu nghề nghiệp tương lai của nhân vật là gì?",
        "answer": "Trở thành phiên dịch viên.",
        "others": [
            "Trở thành luật sư.",
            "Mở cửa hàng bán đồ gia dụng."
        ]
    },
    "n4-bai43": {
        "title": "Sắp hết pin giữa đường",
        "passage": "駅で友達を待っているとき、スマホの電池が[切れそうに|きれそうに · sắp cạn, sắp hết]なりました。コートのボタンも[とれそう|sắp tuột]です。友達が来る前に、ちょっとコンビニへ行って充電器を借りてきます。",
        "passageVi": "Lúc đang đợi bạn ở nhà ga thì pin điện thoại của tôi sắp cạn. Cúc áo khoác cũng sắp tuột ra. Trước khi bạn tới, tôi chạy tạt qua cửa hàng tiện lợi mượn sạc dự phòng rồi quay lại ngay.",
        "question": "Nhân vật ghé cửa hàng tiện lợi để làm gì?",
        "answer": "Mượn sạc cho điện thoại sắp hết pin.",
        "others": [
            "Mua kim chỉ khâu lại áo khoác.",
            "Mua ô vì trời sắp mưa."
        ]
    },
    "n4-bai44": {
        "title": "Đôi giày đi mưa",
        "passage": "きのうは荷物が重すぎて、駅の階段で少し[滑りそうに|すべりそうに · suýt trượt chân]なりました。新しく買った靴は軽くて歩きやすいし、雨の日でも[ぬれにくい|khó bị ướt]です。店員さんがサイズも[丁寧|ていねい · cẩn thận, chu đáo]に調節してくれました。",
        "passageVi": "Hôm qua hành lý nặng quá nên tôi suýt trượt chân ở cầu thang nhà ga. Đôi giày mới mua vừa nhẹ, dễ đi lại vừa khó bị ướt vào ngày mưa. Nhân viên cửa hàng còn chu đáo chỉnh lại kích cỡ giúp tôi.",
        "question": "Ưu điểm của đôi giày mới mua là gì?",
        "answer": "Nhẹ, dễ đi và khó bị ướt khi trời mưa.",
        "others": [
            "Rất dày nhưng hơi nặng.",
            "Chỉ dùng được trong phòng tập."
        ]
    },
    "n4-bai45": {
        "title": "Giữ kỹ phiếu bảo hành",
        "passage": "先週買った時計を大切に使っていたのに、急に止まってしまいました。故障した[場合は|ばあいは · trong trường hợp]、[保証書|ほしょうしょ · phiếu bảo hành]と[領収書|りょうしゅうしょ · hóa đơn]があれば無料で直してもらえます。捨てないで取っておいてよかったです。",
        "passageVi": "Chiếc đồng hồ mua tuần trước dù tôi giữ gìn rất cẩn thận thế mà lại đột ngột ngừng chạy. Trong trường hợp bị hỏng, nếu có phiếu bảo hành và hóa đơn thì sẽ được sửa miễn phí. Thật may vì tôi đã giữ lại chứ không vứt đi.",
        "question": "Nhờ có giấy tờ gì mà nhân vật được sửa đồng hồ miễn phí?",
        "answer": "Phiếu bảo hành và hóa đơn mua hàng.",
        "others": [
            "Thẻ thành viên của ngân hàng.",
            "Giấy giới thiệu của công ty."
        ]
    },
    "n4-bai46": {
        "title": "Kiện hàng giao tận nhà",
        "passage": "ちょうど昼ごはんを食べようとしているところへ、[宅配便|たくはいびん · chuyển phát nhanh]が届きました。先週注文したばかりの本なので、こんなに早く着くとは思いませんでした。あしたは一日中家にいるはずですから、残りの荷物も受け取れます。",
        "passageVi": "Đúng lúc tôi vừa định ăn trưa thì bưu phẩm chuyển phát nhanh giao tới. Vì là cuốn sách mới đặt tuần trước nên tôi không ngờ lại tới nhanh như vậy. Ngày mai chắc chắn tôi ở nhà cả ngày nên sẽ nhận được nốt kiện hàng còn lại.",
        "question": "Bưu phẩm được giao đến vào đúng thời điểm nào?",
        "answer": "Ngay lúc nhân vật chuẩn bị ăn trưa.",
        "others": [
            "Lúc nhân vật đang vắng nhà.",
            "Sau khi nhân vật vừa đi làm về tối muộn."
        ]
    },
    "n4-bai47": {
        "title": "Bản tin dự báo thời tiết",
        "passage": "[天気予報|てんきよほう · dự báo thời tiết]によると、今夜は強い風が吹くそうです。外を見ると、もう木の枝が大きく揺れているようです。明日の朝は道が混むかもしれませんから、早めに準備しておきましょう。",
        "passageVi": "Theo bản tin dự báo thời tiết, nghe nói tối nay sẽ có gió mạnh. Nhìn ra ngoài thì có vẻ cành cây đã bắt đầu rung lắc mạnh rồi. Sáng mai đường có thể đông nên hãy chuẩn bị sớm từ tối nay.",
        "question": "Theo dự báo thời tiết, tối nay sẽ có hiện tượng gì?",
        "answer": "Có gió thổi mạnh.",
        "others": [
            "Tuyết rơi dày đặc.",
            "Trời quang mây và lặng gió."
        ]
    },
    "n4-bai48": {
        "title": "Lớp học thêm buổi tối",
        "passage": "塾の先生は[生徒|せいと · học sinh]に[自由に|じゆうに · tự do]意見を言わせてくれます。[スケジュール|lịch trình]が少し[きつい|căng, dày]ときは、宿題の量を相談させてくれます。わたしも将来、子どもに楽しく勉強させられる先生になりたいです。",
        "passageVi": "Thầy giáo ở lớp học thêm luôn để học sinh tự do nêu ý kiến. Khi lịch học hơi căng, thầy còn cho phép trao đổi về lượng bài tập về nhà. Tương lai tôi cũng muốn trở thành một người thầy giúp trẻ em học tập vui vẻ.",
        "question": "Thầy giáo ở lớp học thêm có cách dạy như thế nào?",
        "answer": "Tạo điều kiện cho học sinh tự do nêu ý kiến.",
        "others": [
            "Không bao giờ giao bài tập về nhà.",
            "Bắt học sinh học thuộc lòng im lặng."
        ]
    },
    "n4-bai49": {
        "title": "Đón tiếp trưởng phòng",
        "passage": "山田部長は十時の新幹線で大阪へ[いらっしゃいます|đến, đi (tôn kính)]。会議の前にこちらの応接室でお茶を[召し上がります|めしあがります · dùng, uống (tôn kính)]。さっき部長が[おっしゃった|đã nói (tôn kính)]資料は、もう机の上に用意してあります。",
        "passageVi": "Trưởng phòng Yamada sẽ đi chuyến tàu Shinkansen lúc 10 giờ tới Osaka. Trước cuộc họp, ngài sẽ dùng trà tại phòng tiếp khách này. Tập tài liệu mà trưởng phòng vừa dặn lúc nãy đã được chuẩn bị sẵn trên bàn.",
        "question": "Trước khi vào họp, trưởng phòng Yamada sẽ làm gì?",
        "answer": "Dùng trà tại phòng tiếp khách.",
        "others": [
            "Tự đi in tài liệu ở tầng một.",
            "Ra ga đón khách lúc 10 giờ tối."
        ]
    },
    "n4-bai50": {
        "title": "Lời chào trong buổi phỏng vấn",
        "passage": "はじめまして。グエン・ミンと[申します|もうします · tên là (khiêm nhường)]。ベトナムから[参りました|まいりました · đến từ (khiêm nhường)]。御社のパンフレットを[拝見して|はいけんして · xem, đọc (khiêm nhường)]、ぜひこちらで働きたいと思いました。どうぞよろしくお願いいたします。",
        "passageVi": "Xin chào quý công ty. Tôi tên là Nguyễn Minh, đến từ Việt Nam. Sau khi đọc ấn phẩm giới thiệu của quý công ty, tôi rất mong được làm việc tại đây. Rất mong nhận được sự giúp đỡ của quý công ty.",
        "question": "Điều gì khiến Nguyễn Minh mong muốn làm việc tại công ty này?",
        "answer": "Đọc ấn phẩm giới thiệu của công ty.",
        "others": [
            "Được người quen trong công ty mời gọi.",
            "Nhà trọ nằm ngay sát văn phòng."
        ]
    },

    // =========================================================
    // JLPT N3 — Mimi Kara Oboeru N3 (Unit 01 – 14)
    // =========================================================
    "unit01": {
        "title": "Buổi sáng đầu tiên đi làm",
        "passage": "今日は初めての[通勤|つうきん · đi làm]だ。駅に着くと、電車が止まっていた。[遅刻|ちこく · đi muộn]しそうなので、すぐに[上司|じょうし · cấp trên]に電話した。会社の前では[先輩|せんぱい · đàn anh, đàn chị]が待っていて、昼の[休憩|きゅうけい · giờ nghỉ]に近くの店を教えてくれた。",
        "passageVi": "Hôm nay là buổi đi làm đầu tiên của tôi. Khi tới nhà ga thì tàu điện đang ngừng chạy. Vì có nguy cơ bị muộn giờ nên tôi lập tức gọi điện báo cho cấp trên. Trước cổng công ty, tiền bối đã đứng đợi sẵn và đến giờ nghỉ trưa còn chỉ cho tôi một quán ăn ở gần đó.",
        "question": "Vì sao nhân vật gọi cho cấp trên?",
        "answer": "Vì tàu ngừng chạy và có thể đến muộn.",
        "others": [
            "Vì muốn đổi giờ nghỉ.",
            "Vì quên địa chỉ công ty."
        ]
    },
    "unit02": {
        "title": "Chiếc ví ở nhà ga",
        "passage": "駅で財布を[見つけた|みつけた · tìm thấy]ので、駅員さんに[預けた|あずけた · gửi giữ]。帰りに駅を通ると、一人の女性が駅員さんに財布のことを[尋ねて|たずねて · hỏi]いた。財布を見て、女性はどこで落としたか[思い出した|おもいだした · nhớ ra]ようだ。私は電車に[間に合った|まにあった · kịp chuyến]ので、そのまま帰った。",
        "passageVi": "Vì nhặt được một chiếc ví ở nhà ga nên tôi đã gửi lại cho nhân viên nhà ga. Lúc về đi ngang qua ga, tôi thấy một người phụ nữ đang hỏi nhân viên về chiếc ví. Nhìn thấy chiếc ví, dường như cô ấy đã nhớ ra mình đánh rơi ở đâu. Còn tôi vì kịp chuyến tàu nên cứ thế đi về.",
        "question": "Nhân vật đã giao chiếc ví cho ai?",
        "answer": "Nhân viên nhà ga.",
        "others": [
            "Người phụ nữ.",
            "Bạn đồng hành."
        ]
    },
    "unit03": {
        "title": "Bức ảnh cũ",
        "passage": "古い箱を開けると、[懐かしい|なつかしい · gợi nhớ ngày xưa]写真が出てきた。写真には[親しい|したしい · thân thiết]友人と海に行った日の私が写っている。色は少し薄いが、海だけは今も[鮮やか|あざやか · rực rỡ]だ。捨てるのは[もったいない|thật phí]ので、[貴重|きちょう · quý giá]な思い出として机に飾った。",
        "passageVi": "Khi mở chiếc hộp cũ ra, tôi bắt gặp một bức ảnh gợi nhiều kỷ niệm xưa. Trong ảnh là tôi vào ngày đi biển cùng người bạn thân. Màu ảnh đã hơi phai nhưng riêng sắc biển đến giờ vẫn rực rỡ. Vứt đi thì thật uổng phí nên tôi đã bày lên bàn như một kỷ niệm quý giá.",
        "question": "Nhân vật làm gì với bức ảnh?",
        "answer": "Đặt ảnh trên bàn.",
        "others": [
            "Cất lại vào hộp.",
            "Gửi ảnh cho bạn."
        ]
    },
    "unit04": {
        "title": "Suýt lỡ buổi diễn",
        "passage": "初めてのコンサートに[わくわく|háo hức]していた。ところが、[うっかり|sơ ý]チケットを家に忘れた。走って取りに戻り、開演に[ぎりぎり|vừa kịp sát giờ]間に合った。席に着いて[ほっと|nhẹ cả người]したとき、[ようやく|cuối cùng]音楽が始まった。",
        "passageVi": "Tôi đã vô cùng háo hức trước buổi hòa nhạc đầu tiên. Thế nhưng tôi lại sơ ý để quên vé ở nhà. Tôi chạy vội về lấy và vừa kịp sát giờ mở màn. Đúng lúc ngồi vào chỗ và thở phào nhẹ nhõm thì cuối cùng tiếng nhạc cũng vang lên.",
        "question": "Vì sao nhân vật phải quay về nhà?",
        "answer": "Để lấy vé.",
        "others": [
            "Để thay quần áo.",
            "Để tìm đường."
        ]
    },
    "unit05": {
        "title": "Chuyến công tác",
        "passage": "来月の[出張|しゅっちょう · chuyến công tác]には[予算|よさん · ngân sách]がある。駅前のホテルは便利だが、[料金|りょうきん · giá phòng]が高い。会社に[相談|そうだん · trao đổi xin ý kiến]すると、早く予約すれば[割引|わりびき · giảm giá]があると分かった。そこで今日中に予約することにした。",
        "passageVi": "Chuyến công tác tháng sau có mức ngân sách giới hạn. Khách sạn trước ga tuy tiện lợi nhưng giá phòng lại cao. Khi trao đổi với công ty, tôi biết rằng nếu đặt sớm sẽ được giảm giá. Vì vậy tôi quyết định đặt phòng ngay trong hôm nay.",
        "question": "Vì sao nhân vật đặt phòng ngay hôm nay?",
        "answer": "Đặt sớm được giảm giá.",
        "others": [
            "Công ty sắp đóng cửa.",
            "Khách sạn ở xa ga."
        ]
    },
    "unit06": {
        "title": "Bưu thiếp bị trả lại",
        "passage": "友達に送ったはがきが戻ってきた。住所を[見直す|みなおす · kiểm tra lại]と、部屋の番号を[見落として|みおとして · bỏ sót]いたことに[気づいた|きづいた · nhận ra]。番号を入れて住所を[書き直した|かきなおした · viết lại]。今度は友達が無事に[受け取れる|うけとれる · có thể nhận được]だろう。",
        "passageVi": "Tấm bưu thiếp gửi cho bạn đã bị hoàn trả lại. Khi kiểm tra lại địa chỉ, tôi nhận ra mình đã bỏ sót số phòng. Tôi thêm số phòng và viết lại địa chỉ. Lần này chắc hẳn bạn tôi sẽ nhận được suôn sẻ.",
        "question": "Lần gửi đầu thiếu thông tin nào?",
        "answer": "Số phòng.",
        "others": [
            "Tên người nhận.",
            "Mã bưu chính."
        ]
    },
    "unit07": {
        "title": "Đổi cách đi làm",
        "passage": "朝のバスはよく[渋滞|じゅうたい · tắc đường]に巻き込まれる。そこで駅まで歩き、電車で通うことにした。[片道|かたみち · một chiều]の[運賃|うんちん · giá vé]を調べると、毎日なら[定期券|ていきけん · vé tháng]のほうが安い。少し歩くので、お金の[節約|せつやく · tiết kiệm]にも運動にもなる。",
        "passageVi": "Xe buýt buổi sáng thường xuyên bị kẹt đường. Vì thế tôi quyết định đi bộ ra ga và đi làm bằng tàu điện. Khi tra giá vé một chiều, tôi thấy nếu đi hằng ngày thì mua vé tháng sẽ rẻ hơn. Đi bộ thêm một chút vừa tiết kiệm tiền lại vừa rèn luyện sức khỏe.",
        "question": "Vì sao nhân vật chọn vé tháng?",
        "answer": "Đi hằng ngày thì rẻ hơn.",
        "others": [
            "Vé tháng có ghế riêng.",
            "Vì bến xe buýt đã đóng cửa."
        ]
    },
    "unit08": {
        "title": "Lần đầu phát biểu",
        "passage": "発表の前はいつも[緊張する|きんちょうする · căng thẳng]。今日は友達が私を[励まして|はげまして · động viên]くれた。資料の順番を一緒に[確認する|かくにんする · kiểm tra]と、少し[安心した|あんしんした · yên tâm]。発表の後、手伝ってくれた友達に[感謝した|かんしゃした · biết ơn]。",
        "passageVi": "Trước buổi thuyết trình lúc nào tôi cũng căng thẳng. Hôm nay người bạn đã động viên tôi. Khi cùng bạn kiểm tra lại thứ tự tài liệu, tôi thấy yên tâm hơn đôi chút. Sau buổi phát biểu, tôi đã bày tỏ lòng biết ơn tới người bạn đã giúp mình.",
        "question": "Điều gì giúp nhân vật yên tâm hơn?",
        "answer": "Cùng bạn kiểm tra thứ tự tài liệu.",
        "others": [
            "Hủy buổi phát biểu.",
            "Đổi đề tài vào phút cuối."
        ]
    },
    "unit09": {
        "title": "Tờ thông báo của câu lạc bộ",
        "passage": "クラブの[イベント|sự kiện]について[アンケート|bảng khảo sát]を配った。最初の質問は少し[曖昧|あいまい · mơ hồ]だった。「いつがいいですか」を「土曜と日曜のどちらがいいですか」に変えた。質問が[具体的|ぐたいてき · cụ thể]になり、[スケジュール|lịch trình]を決めやすくなった。",
        "passageVi": "Câu lạc bộ đã phát bảng khảo sát về sự kiện sắp tới. Câu hỏi ban đầu hơi mơ hồ. Chúng tôi đổi câu “Khi nào thì tiện?” thành “Thứ Bảy và Chủ nhật thì ngày nào tiện hơn?”. Câu hỏi trở nên cụ thể hơn nên việc chốt lịch trình cũng dễ dàng hơn.",
        "question": "Nhóm đã sửa gì trong khảo sát?",
        "answer": "Thu hẹp lựa chọn vào thứ Bảy và Chủ nhật.",
        "others": [
            "Hỏi tên từng thành viên.",
            "Bỏ câu hỏi về thời gian."
        ]
    },
    "unit10": {
        "title": "Đổi kế hoạch đi dã ngoại",
        "passage": "明日は公園に行く予定だった。[ところが|thế nhưng]、午後は[かなり|khá]強い雨が降るらしい。[そこで|vì vậy]、午前中だけ公園を歩くことにした。[ただし|với điều kiện là]、朝から雨なら中止だ。[そのため|vì thế]、出発前にもう一度天気を確認する。",
        "passageVi": "Ngày mai vốn dĩ chúng tôi dự định đi công viên. Thế nhưng nghe nói buổi chiều sẽ có mưa khá to. Vì vậy chúng tôi quyết định chỉ đi dạo công viên vào buổi sáng. Tuy nhiên, nếu mưa ngay từ sáng thì sẽ hủy. Do đó trước khi xuất phát tôi sẽ kiểm tra lại thời tiết một lần nữa.",
        "question": "Khi nào chuyến đi sẽ bị hủy?",
        "answer": "Nếu trời mưa ngay từ sáng.",
        "others": [
            "Nếu chiều có mưa.",
            "Nếu công viên đông."
        ]
    },
    "unit11": {
        "title": "Bài tập quan sát",
        "passage": "大学の[講義|こうぎ · buổi giảng đại học]で、小さな[実験|じっけん · thí nghiệm]をした。二つの鉢を別の場所に置き、葉の色を毎日[観察|かんさつ · quan sát]した。結果を写真で[保存|ほぞん · lưu lại]すると、小さな違いにも気づけた。最後に記録を[分析|ぶんせき · phân tích]して発表した。",
        "passageVi": "Trong giờ học ở đại học, chúng tôi đã làm một thí nghiệm nhỏ. Đặt hai chậu cây ở hai nơi khác nhau rồi quan sát màu lá hằng ngày. Nhờ lưu lại kết quả bằng hình ảnh, chúng tôi nhận ra được cả những khác biệt nhỏ. Cuối cùng nhóm phân tích dữ liệu ghi chép và thuyết trình.",
        "question": "Sinh viên dùng ảnh để làm gì?",
        "answer": "Lưu lại thay đổi của lá.",
        "others": [
            "Quảng cáo chậu cây.",
            "Đăng ký môn học."
        ]
    },
    "unit12": {
        "title": "Tờ áp phích",
        "passage": "文化祭のポスター作りを任されて、最初は[不安|ふあん · lo lắng]だった。[締め切り|しめきり · hạn chót]まで三日しかない。友達に[協力|きょうりょく · sự hợp tác, giúp sức]を頼み、絵と文字の[役割|やくわり · vai trò]を分けた。[当日|とうじつ · đúng ngày diễn ra]、入口に飾られたポスターを見てうれしくなった。",
        "passageVi": "Được giao làm áp phích cho lễ hội văn hóa, ban đầu tôi khá lo lắng vì chỉ còn ba ngày nữa là tới hạn chót. Tôi nhờ bạn bè hợp tác rồi phân chia vai trò người vẽ tranh, người viết chữ. Đúng ngày hội, nhìn tấm áp phích treo ở cổng vào mà lòng tôi ngập tràn niềm vui.",
        "question": "Nhóm đã làm cách nào để kịp hạn?",
        "answer": "Chia nhau phần vẽ và phần chữ.",
        "others": [
            "Xin lùi ngày hội.",
            "Dùng lại áp phích cũ."
        ]
    },
    "unit13": {
        "title": "Gửi quà cho em gái",
        "passage": "妹の誕生日に二つのかばんを[比べた|くらべた · so sánh]。軽いほうを選び、店で住所を[確かめた|たしかめた · kiểm tra lại]。店員さんは「金曜日に[届けます|とどけます · sẽ giao đến]」と言った。金曜日の夜、妹から「今[届いた|とどいた · đã tới]よ。とても[気に入った|きにいった · ưng ý]よ」と連絡が来た。",
        "passageVi": "Nhân dịp sinh nhật em gái, tôi đã so sánh hai chiếc túi xách. Tôi chọn chiếc nhẹ hơn rồi kiểm tra kỹ lại địa chỉ ngay tại cửa hàng. Nhân viên nói: “Thứ Sáu chúng tôi sẽ giao tới”. Tối thứ Sáu, em gái nhắn tin báo: “Túi vừa tới nơi rồi, em ưng lắm!”.",
        "question": "Nhân vật chọn chiếc túi theo tiêu chí nào?",
        "answer": "Nhẹ hơn.",
        "others": [
            "Rộng hơn.",
            "Rẻ hơn."
        ]
    },
    "unit14": {
        "title": "Trước khi gửi thư",
        "passage": "初めて取引先にメールを書くので、少し[気が重い|きがおもい · thấy ngại, nặng lòng]。先輩は送る前に文章に[目を通して|めをとおして · đọc lướt kiểm tra]くれた。「ここをもう少し[丁寧|ていねい · lịch sự]にしよう」と言われ、言葉を選び直した。最後に宛先も[慎重|しんちょう · cẩn trọng]に確認し、相手に[直接|ちょくせつ · trực tiếp]送った。",
        "passageVi": "Vì lần đầu viết email cho đối tác nên tôi thấy hơi áp lực. Tiền bối đã đọc qua nội dung giúp tôi trước khi gửi. Được góp ý “Chỗ này mình diễn đạt lịch sự hơn chút nữa nhé”, tôi đã chọn lại từ ngữ. Cuối cùng tôi kiểm tra cẩn trọng địa chỉ người nhận rồi gửi trực tiếp cho đối tác.",
        "question": "Tiền bối đề nghị sửa điều gì?",
        "answer": "Dùng từ lịch sự hơn.",
        "others": [
            "Đổi người nhận.",
            "Gửi một bức thư giấy."
        ]
    }
};
