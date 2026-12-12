(function(w, jQuery){

	sec_faq = {

		titularH: null,
		playVideo: null,



		init:function () {

		//sec_faq.openPreguntas(event, 'conseguir');
		sec_faq.accordion();

		},


		openPreguntas: function (evt, cual) {
		    // Declare all variables
		    var i, tabcontent, tablinks;

		    // Get all elements with class="tabcontent" and hide them
		    tabcontent = document.getElementsByClassName("tabcontent");
		    for (i = 0; i < tabcontent.length; i++) {
		        tabcontent[i].style.display = "none";
		    }

		    // Get all elements with class="tablinks" and remove the class "active2"
		    tablinks = document.getElementsByClassName("tablinks");
		    for (i = 0; i < tablinks.length; i++) {
		        tablinks[i].className = tablinks[i].className.replace(" active2", "");
		    }

		    // Show the current tab, and add an "active" class to the button that opened the tab
		    document.getElementById(cual).style.display = "block";
		    evt.currentTarget.className += " active2";
		},
		accordion: function()
		{

			var acc = document.getElementsByClassName("accordion");
			var i;

			for (i = 0; i < acc.length; i++) {
			  acc[i].addEventListener("click", function() {
			    this.classList.toggle("active"); this.setAttribute("aria-expanded", this.classList.contains("active"));
			    var panel = this.nextElementSibling;
			    if (panel.style.maxHeight){
			      panel.style.maxHeight = null;
			      //TweenMax.to(panel, .3, {maxHeight: 0,  ease:Quad.easeOut});
			          TweenLite.to(panel, 0.2, {height:0})

			    } else {
			       panel.style.maxHeight = '100%';
			       TweenLite.set(panel, {height:"auto"})
			       TweenLite.from(panel, 0.2, {height:0})
    
			      //TweenMax.to(panel, .3, {maxHeight: '100%',  ease:Quad.easeOut});


			    } 
			  });
			}
		},



		// animacionIntro: function()
		// {
	 //  		TweenMax.to(this.video_intro, .5, {opacity: 1,  ease:Quad.easeOut});

	 //  	    this.tl_animacion.addLabel( "paso1");
	 //  		this.tl_animacion.to(sec_faq.titularH1, .5, {opacity: 1,  ease:Quad.easeOut}, "paso1+=1");
	 //  		this.tl_animacion.to(sec_faq.titularH2, .5, {opacity: 1,  ease:Quad.easeOut}, "paso1+=1.2");
  // 			this.tl_animacion.to(sec_faq.cont_flecha, .5, {opacity: 1,  ease:Quad.easeOut}, "paso1+=1.4");
  			
		// },

		// onResize: function () {
		// 	getDocWH ();
		// },
		
		// altoTitularHome: function()
		// {

	 //  		this.playVideoH = this.titularH.height();
	 //  		TweenMax.set(this.playVideo, {height: sec_faq.playVideoH});

		// },
	}
	
	w.sec_faq_ = sec_faq;

})(window, jQuery);




